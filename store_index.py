from src.helper import load_pdf_file, text_split, download_hugging_face_embeddings
from pinecone.grpc import PineconeGRPC as Pinecone
from pinecone import ServerlessSpec
from langchain_pinecone import PineconeVectorStore
from dotenv import load_dotenv
import os


load_dotenv()

PINECONE_API_KEY=os.environ.get('PINECONE_API_KEY')
os.environ["PINECONE_API_KEY"] = PINECONE_API_KEY


extracted_data=load_pdf_file(data='Data/')
text_chunks=text_split(extracted_data)
embeddings = download_hugging_face_embeddings()


pc = Pinecone(api_key=PINECONE_API_KEY)

index_name = "medicalbot"

# Check if index already exists, if not create it
try:
    existing_indexes = pc.list_indexes()
    index_names = [idx.name for idx in existing_indexes] if hasattr(existing_indexes, '__iter__') else []
    if index_name not in index_names:
        pc.create_index(
            name=index_name,
            dimension=384, 
            metric="cosine", 
            spec=ServerlessSpec(
                cloud="aws", 
                region="us-east-1"
            ) 
        )
        print(f"Created new index: {index_name}")
    else:
        print(f"Index {index_name} already exists, skipping creation")
except Exception as e:
    # If listing fails, try to create the index (will fail if it exists)
    try:
        pc.create_index(
            name=index_name,
            dimension=384, 
            metric="cosine", 
            spec=ServerlessSpec(
                cloud="aws", 
                region="us-east-1"
            ) 
        )
        print(f"Created new index: {index_name}")
    except Exception as create_error:
        if "already exists" in str(create_error).lower() or "already_exist" in str(create_error).lower():
            print(f"Index {index_name} already exists, skipping creation")
        else:
            raise create_error 

# Embed each chunk and upsert the embeddings into your Pinecone index.
docsearch = PineconeVectorStore.from_documents(
    documents=text_chunks,
    index_name=index_name,
    embedding=embeddings, 
)
