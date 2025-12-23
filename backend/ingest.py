import os
import shutil
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from dotenv import load_dotenv

load_dotenv()

# --- CONFIGURATION ---
DB_DIR = "./db"
DOCS_DIR = "documents"
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# --- 1. THE MANIFEST (Real-World Metadata Management) ---
# This simulates a database record for each document.
# We explicitly map files to their applicable State, Year, and Type.
DOCUMENT_MANIFEST = [
    {
        "filename": "pilot_policy.pdf",
        "metadata": {
            "doc_name": "pilot_policy.pdf",
            "friendly_name": "National Pilot Loss of License Policy (2024)",
            "state": "National",
            "effective_year": 2024,
            "source_type": "External Regulation",
            "claim_types": ["Medical", "Loss of License"]
        }
    },
    {
        "filename": "internal_sop.pdf", # Or .pdf if you converted it
        "metadata": {
            "doc_name": "internal_sop.pdf",
            "friendly_name": "Standard Operating Procedures: Renewals",
            "state": "National",
            "effective_year": 2024,
            "source_type": "Internal SOP",
            "claim_types": ["Medical", "Renewal", "Fast-Track"]
        }
    }
    # You can easily add "florida_addendum.pdf" here later!
]

def ingest_docs():
    all_docs = []
    
    print(f"🚀 Starting Ingestion for {len(DOCUMENT_MANIFEST)} managed documents...")

    for entry in DOCUMENT_MANIFEST:
        filename = entry["filename"]
        meta = entry["metadata"]
        filepath = os.path.join(DOCS_DIR, filename)

        if not os.path.exists(filepath):
            print(f"⚠️  SKIPPING: {filename} (File not found)")
            continue

        print(f"📄 Processing: {filename} [{meta['state']} | {meta['effective_year']}]")

        # Load based on extension
        if filename.endswith(".pdf"):
            loader = PyPDFLoader(filepath)
            raw_docs = loader.load()
        else:
            loader = TextLoader(filepath)
            raw_docs = loader.load()

        # Tagging
        for doc in raw_docs:
            # Create a clean copy of metadata
            clean_meta = meta.copy()
            
            # FIX: ChromaDB crashes on lists. Convert ["A", "B"] -> "A, B"
            for key, value in clean_meta.items():
                if isinstance(value, list):
                    clean_meta[key] = ", ".join(value)
            
            # Apply cleaned metadata
            doc.metadata.update(clean_meta)
            
            # Ensure page number exists
            if "page" not in doc.metadata:
                doc.metadata["page"] = 1
        all_docs.extend(raw_docs)

    if not all_docs:
        print("❌ No documents processed. Exiting.")
        return

    # --- 2. INTELLIGENT CHUNKING ---
    # 800 chars / 150 overlap is the "Goldilocks" zone for Legal/Policy data.
    # It catches full paragraphs (clauses) without losing context.
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=150,
        separators=["\n\n", "\n", ".", "!", "?", " ", ""] # Semantic priority
    )
    splits = text_splitter.split_documents(all_docs)

    # --- 3. DATABASE REFRESH ---
    if os.path.exists(DB_DIR):
        shutil.rmtree(DB_DIR)
        print("🧹 Cleared existing Vector Store.")

    print(f"📥 Indexing {len(splits)} chunks into ChromaDB...")
    Chroma.from_documents(documents=splits, embedding=embeddings, persist_directory=DB_DIR)
    print("✅ Ingestion Complete. Data is structured and filtered.")

if __name__ == "__main__":
    ingest_docs()
