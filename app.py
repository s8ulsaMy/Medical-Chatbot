from flask import Flask, render_template, jsonify, request
from src.helper import download_hugging_face_embeddings
from langchain_pinecone import PineconeVectorStore
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from dotenv import load_dotenv
from src.prompt import *
import os
import traceback

app = Flask(__name__)

load_dotenv()

PINECONE_API_KEY=os.environ.get('PINECONE_API_KEY')
OPENAI_API_KEY=os.environ.get('OPENAI_API_KEY')
GROQ_API_KEY=os.environ.get('GROQ_API_KEY')

# LLM Provider Selection: 'ollama', 'groq', or 'openai'
LLM_PROVIDER = os.environ.get('LLM_PROVIDER', 'groq').lower()  # Default to Groq (free tier)

# Validate API keys
if not PINECONE_API_KEY:
    print("WARNING: PINECONE_API_KEY not found in environment variables")

os.environ["PINECONE_API_KEY"] = PINECONE_API_KEY

# Initialize LLM based on provider
def initialize_llm():
    """Initialize LLM based on the selected provider"""
    if LLM_PROVIDER == 'ollama':
        try:
            from langchain_ollama import OllamaLLM
            print("Using Ollama (Free Local LLM)")
            # Default model: llama2, mistral, or llama3.1 (install via: ollama pull llama3.1)
            model_name = os.environ.get('OLLAMA_MODEL', 'llama3.1')
            llm = OllamaLLM(model=model_name, temperature=0.4, num_predict=500)
            return llm
        except ImportError:
            print("ERROR: langchain-ollama not installed. Install with: pip install langchain-ollama")
            print("Also install Ollama from: https://ollama.ai")
            raise
        except Exception as e:
            print(f"ERROR: Ollama not running. Start Ollama and pull a model:")
            print(f"  1. Install Ollama from https://ollama.ai")
            print(f"  2. Run: ollama pull llama3.1")
            print(f"  3. Make sure Ollama is running")
            raise
    
    elif LLM_PROVIDER == 'groq':
        try:
            from langchain_groq import ChatGroq
            print("Using Groq (Free Tier - Very Fast!)")
            if not GROQ_API_KEY:
                print("WARNING: GROQ_API_KEY not found. Get free API key from: https://console.groq.com")
                raise ValueError("GROQ_API_KEY is required")
            os.environ["GROQ_API_KEY"] = GROQ_API_KEY
            # Groq uses ChatGroq (chat model)
            llm = ChatGroq(
                groq_api_key=GROQ_API_KEY,
                model_name="llama-3.1-8b-instant",  # Free tier model - very fast!
                temperature=0.4,
                max_tokens=500
            )
            return llm
        except ImportError:
            print("ERROR: langchain-groq not installed. Install with: pip install langchain-groq")
            raise
        except Exception as e:
            print(f"ERROR initializing Groq: {str(e)}")
            print("Get free API key from: https://console.groq.com")
            raise
    
    elif LLM_PROVIDER == 'openai':
        try:
            from langchain_openai import OpenAI
            print("Using OpenAI")
            if not OPENAI_API_KEY:
                print("WARNING: OPENAI_API_KEY not found in environment variables")
                raise ValueError("OPENAI_API_KEY is required")
            os.environ["OPENAI_API_KEY"] = OPENAI_API_KEY
            llm = OpenAI(temperature=0.4, max_tokens=500)
            return llm
        except ImportError:
            print("ERROR: langchain-openai not installed")
            raise
        except Exception as e:
            print(f"ERROR initializing OpenAI: {str(e)}")
            raise
    else:
        raise ValueError(f"Unknown LLM_PROVIDER: {LLM_PROVIDER}. Use 'ollama', 'groq', or 'openai'")

try:
    embeddings = download_hugging_face_embeddings()
    index_name = "medicalbot"

    # Embed each chunk and upsert the embeddings into your Pinecone index.
    docsearch = PineconeVectorStore.from_existing_index(
        index_name=index_name,
        embedding=embeddings
    )

    retriever = docsearch.as_retriever(search_type="similarity", search_kwargs={"k":3})

    # Initialize LLM
    llm = initialize_llm()
    
    # Updated for LangChain 1.0 - using LCEL (LangChain Expression Language)
    prompt = ChatPromptTemplate.from_messages(
        [
            ("system", system_prompt),
            ("human", "{input}"),
        ]
    )

    # Create RAG chain using LCEL
    def format_docs(docs):
        return "\n\n".join(doc.page_content for doc in docs)
    
    rag_chain = (
        {"context": retriever | format_docs, "input": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )
    print(f"✓ RAG chain initialized successfully with {LLM_PROVIDER.upper()}")
except Exception as e:
    print(f"ERROR during initialization: {str(e)}")
    print(traceback.format_exc())
    rag_chain = None
    docsearch = None


@app.route("/")
def index():
    return render_template('chat.html')


@app.route("/get", methods=["GET", "POST"])
def chat():
    try:
        if not rag_chain:
            return jsonify({"error": "RAG chain not initialized. Please check your API keys and ensure the index is created."}), 500
        
        msg = request.form.get("msg", "")
        if not msg:
            return jsonify({"error": "No message provided"}), 400
        
        print(f"User query: {msg}")
        
        # Invoke the RAG chain (LCEL returns string directly)
        answer = rag_chain.invoke(msg)
        
        print(f"Response: {answer}")
        return str(answer)
        
    except Exception as e:
        error_msg = str(e)
        print(f"Error in chat endpoint: {error_msg}")
        print(traceback.format_exc())
        
        # Handle specific OpenAI errors
        if "quota" in error_msg.lower() or "429" in error_msg or "insufficient_quota" in error_msg.lower():
            return jsonify({"error": "OpenAI API quota exceeded. Please check your OpenAI account billing and quota limits."}), 429
        elif "rate limit" in error_msg.lower():
            return jsonify({"error": "OpenAI API rate limit exceeded. Please try again in a moment."}), 429
        elif "unauthorized" in error_msg.lower() or "401" in error_msg:
            return jsonify({"error": "Invalid OpenAI API key. Please check your .env file."}), 401
        elif "pinecone" in error_msg.lower():
            return jsonify({"error": "Pinecone error. Please check your Pinecone API key and index."}), 500
        else:
            return jsonify({"error": f"An error occurred: {error_msg}"}), 500




if __name__ == '__main__':
    app.run(host="0.0.0.0", port= 8080, debug= True)
