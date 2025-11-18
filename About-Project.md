# MediMind: A Stateful AI-Powered Medical Diagnostic Assistant

## Table of Contents
1. [How to Run the Project](#how-to-run-the-project)
2. [Project Overview & Working](#project-overview--working)
3. [Core Architecture: The "Stateful AI Doctor"](#core-architecture-the-stateful-ai-doctor)
4. [Technology Stack & Key Processes](#technology-stack--key-processes)
5. [Final Project Report Summary (Abstract)](#final-project-report-summary-abstract)

---

## How to Run the Project

This section provides a complete step-by-step guide for setting up and running the MediMind project from scratch.

### Prerequisites
- Python 3.8 or higher
- Conda (Anaconda or Miniconda)
- API keys for: Pinecone, Groq (or OpenAI), and optionally OpenAI

### Step 1: Create Conda Environment

Create a new conda environment with Python 3.8+:

```bash
conda create -n medimind python=3.8
conda activate medimind
```

### Step 2: Install Dependencies

Navigate to the project directory and install all required packages:

```bash
cd /path/to/End-to-end-Medical-Chatbot-Generative-AI-main
pip install -r requirements.txt
```

This will install:
- `sentence-transformers>=5.1.2` - For generating embeddings
- `langchain` - Main AI framework
- `flask` - Web server framework
- `pypdf` - PDF processing
- `python-dotenv` - Environment variable management
- `pinecone[grpc]` - Vector database
- `langchain-pinecone` - LangChain integration for Pinecone
- `langchain_community` - Community LangChain components
- `langchain_groq` - Groq LLM integration (free tier, very fast)
- `langchain_openai` - OpenAI integration (optional)
- `langchain_ollama` - Ollama integration (optional, for local LLMs)
- `langchain_core` - Core LangChain components

### Step 3: Configure Environment Variables

Create a `.env` file in the project root directory with the following API keys:

```env
# Required: Pinecone API Key
PINECONE_API_KEY=your_pinecone_api_key_here

# Required: Groq API Key (Free tier available at https://groq.com)
GROQ_API_KEY=your_groq_api_key_here

# Optional: OpenAI API Key (if using OpenAI instead of Groq)
OPENAI_API_KEY=your_openai_api_key_here

# Optional: LLM Provider Selection ('groq', 'openai', or 'ollama')
# Default is 'groq' (recommended for free tier)
LLM_PROVIDER=groq

# Optional: Flask Secret Key (for session management)
FLASK_SECRET_KEY=your_secret_key_here
```

**Where to Get API Keys:**
- **Pinecone**: Sign up at https://www.pinecone.io/ (free tier available)
- **Groq**: Sign up at https://groq.com/ (free tier with generous limits)
- **OpenAI**: Sign up at https://platform.openai.com/ (paid, but high quality)

### Step 4: Build the Knowledge Base

The project uses a two-step process to build the vector knowledge base from the medical PDF:

#### Step 4a: Prepare the Data
Ensure your medical PDF file is located in the `Data/` directory. The project expects a file named `Medical_book.pdf` (or any PDF file in that directory).

#### Step 4b: Create the Vector Index
Run the `store_index.py` script to:
1. Load the PDF file
2. Split it into text chunks
3. Generate embeddings using HuggingFace's `all-MiniLM-L6-v2` model (384 dimensions)
4. Create a Pinecone index named "medicalbot" (if it doesn't exist)
5. Upload all embeddings to Pinecone

```bash
python store_index.py
```

**Expected Output:**
```
Created new index: medicalbot
# OR
Index medicalbot already exists, skipping creation
```

This process may take a few minutes depending on the size of your PDF. The script automatically handles:
- Checking if the index already exists (prevents duplicate creation)
- Splitting documents into chunks of 500 characters with 20-character overlap
- Generating embeddings for each chunk
- Uploading embeddings to Pinecone

### Step 5: Run the Application

Start the Flask server:

```bash
python app.py
```

**Expected Output:**
```
✓ Joyful General AI Chain initialized (Hybrid Personality)
✓ State Machine AI tools initialized
Using Groq (Free Tier - Very Fast!)
✓ Tool C: Book RAG Chain initialized (for BOOK_QUESTION)
✓ Off-Topic rejection removed - Using Joyful General AI instead
✓ All AI tools initialized successfully! Using GROQ for main responses
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on all addresses (0.0.0.0)
 * Running on http://127.0.0.1:8080
 * Running on http://192.168.x.x:8080
```

### Step 6: Access the Application

Open your web browser and navigate to:

```
http://localhost:8080
```

You should see the MediMind chat interface with:
- A modern, responsive UI with blue-toned gradient background
- Dynamic tab title cycling
- Animated welcome message
- Auto-resizing text input
- Chat message animations

---

## Project Overview & Working

### Core Concept

MediMind is an **intelligent, stateful medical diagnostic assistant** that combines multiple AI technologies to provide intelligent medical consultations. Unlike traditional chatbots that treat each message independently (stateless), MediMind maintains **conversational context** through a sophisticated state machine, enabling multi-turn diagnostic flows.

### The Problem: Stateless vs. Stateful

**Stateless Bot (The Problem):**
A traditional stateless chatbot treats each user message as an isolated query. This creates critical failures:
- **The "4" Bug**: If a bot asks "On a scale of 1-5, how severe is your cough?" and the user responds "4", the bot has no memory of what it just asked. It might interpret "4" as a new symptom or ignore it entirely.
- **Lost Context**: Follow-up questions break the conversation flow. The bot cannot remember previous symptoms, questions asked, or the current phase of diagnosis.
- **No Continuity**: Each interaction is independent, making complex multi-step processes impossible.

**Stateful Bot (Our Solution):**
MediMind uses **Flask sessions** to maintain state across multiple user interactions. The bot remembers:
- What symptoms the user has reported
- What questions it has asked
- What phase of the diagnostic process it's in
- The severity ratings for each symptom

This enables **intelligent, multi-turn conversations** that feel natural and maintain context.

### Main Feature: Conversational Diagnostic Flow

MediMind's primary innovation is the **"Conversational Diagnostic Flow"** - a structured, multi-step process that mimics a real medical consultation:

1. **Symptom Detection**: User reports symptoms (e.g., "I have a cough and fever")
2. **Cluster Suggestion**: Bot asks about related symptoms ("Is it accompanied by anything else, like body aches or chills?")
3. **Symptom Confirmation**: User confirms or adds more symptoms
4. **Severity Collection**: Bot asks for severity ratings (1-5) for each symptom
5. **Emergency Check**: Bot checks for critical symptom combinations
6. **Final Diagnosis**: Bot generates a comprehensive diagnostic report with:
   - Top 3 probable conditions
   - Confidence scores
   - Precautions and recommendations
   - Recommended doctor type

This entire flow is managed by a **Finite State Machine** that ensures the conversation progresses logically and maintains context at every step.

---

## Core Architecture: The "Stateful AI Doctor"

### The Finite State Machine

MediMind's core architecture is built around a **Finite State Machine (FSM)** with four distinct states. Each state represents a specific phase of the diagnostic conversation, and the bot transitions between states based on user input and internal logic.

#### State Constants

```python
STATE_DEFAULT = "DEFAULT"                    # Idle, waiting for new queries
STATE_GATHERING_SYMPTOMS = "GATHERING_SYMPTOMS"  # Collecting symptom information
STATE_GATHERING_SEVERITY = "GATHERING_SEVERITY"  # Collecting severity ratings
STATE_PREDICTING = "PREDICTING"              # Generating final diagnosis
```

#### Session Memory

The bot maintains the following data in Flask sessions:

- **`diag_state`**: Current state of the FSM
- **`confirmed_symptoms`**: List of symptoms reported by the user
- **`symptom_severities`**: Dictionary mapping symptoms to their severity ratings (1-5)
- **`symptom_queue`**: Temporary queue of symptoms awaiting severity ratings
- **`last_question`**: The last question asked (for interrupt handling)

---

### State 1: `DEFAULT` State - The Master Router

The `DEFAULT` state is the **entry point** for all new conversations. It acts as an intelligent router that classifies user input and routes it to the appropriate handler.

#### Master Reset (Priority Check)

**Before any other logic**, the bot checks for reset commands:
- Keywords: "clear", "reset", "start over", "let's start again", "restart", "new conversation"
- **Action**: Clears entire session and returns a fresh welcome message
- **Purpose**: Allows users to start a new conversation at any time

#### Five Routing Paths

The `DEFAULT` state handles five distinct types of queries:

##### 1. Reset Command
- **Detection**: Keyword matching in user message
- **Action**: `session.clear()` → Return welcome message
- **State**: Remains in `DEFAULT`

##### 2. Small Talk Handler
- **Detection**: Exact or close matches for greetings/thanks ("hi", "hello", "thanks", "bye")
- **Action**: Returns friendly, hard-coded response with medical pivot
- **Example**: "thanks" → "You're welcome! Is there anything medical I can help you with?"
- **State**: Remains in `DEFAULT`

##### 3. Symptom Detection (Starts Diagnostic Flow)
- **Detection**: Uses `query_classifier_chain` to identify `SYMPTOM` classification
- **Process**:
  1. `symptom_parser_chain` extracts symptoms from user input
  2. Applies fuzzy matching and synonym correction (e.g., "hedache" → "headache", "high temperature" → "fever")
  3. Adds symptoms to `confirmed_symptoms` list
  4. Moves to `GATHERING_SYMPTOMS` state
  5. `cluster_suggestion_chain` generates related symptom suggestions
  6. Asks: "Okay, [symptom]. Is it accompanied by anything else, like [suggestion1], [suggestion2], or [suggestion3]?"
- **State Transition**: `DEFAULT` → `GATHERING_SYMPTOMS`

##### 4. Book Question (RAG Tool)
- **Detection**: `query_classifier_chain` identifies `BOOK_QUESTION`
- **Action**: Uses **RAG (Retrieval-Augmented Generation)** chain:
  1. Searches Pinecone vector database for relevant medical information
  2. Retrieves top 3 most similar text chunks from the medical PDF
  3. Passes context to LLM for answer generation
  4. Returns answer based on the medical book content
- **State**: Remains in `DEFAULT` (doesn't start diagnostic flow)

##### 5. Catch-All: Joyful General AI
- **Detection**: All queries that don't match above categories
- **Action**: Uses **"Joyful General AI"** chain with hybrid personality:
  - Answers any question (medical or non-medical)
  - For non-medical questions: Provides full, helpful answer, then **pivots back** to medical purpose
  - Example: User asks "What is a car?" → Bot explains cars, then says "Now, is there anything medical I can help you with?"
- **State**: Remains in `DEFAULT`

**Key Innovation**: The `DEFAULT` state never rejects queries. It either starts a diagnostic flow or uses the Joyful AI to handle everything gracefully.

---

### State 2: `GATHERING_SYMPTOMS` State - Cluster Suggestion Phase

Once symptoms are detected, the bot enters `GATHERING_SYMPTOMS` to collect additional related symptoms.

#### Context-Aware Interrupt Handling

**Before processing symptom confirmation**, the bot checks if the user is asking a factual question (interruption):
- **Detection**: Uses `query_classifier_chain` to identify `BOOK_QUESTION` or `GENERAL_MEDICAL`
- **Action**: 
  1. **Pauses** the diagnostic flow
  2. Answers the factual question using RAG or General Medical chain
  3. **Resumes** by re-asking the original symptom question
- **Example**: User asks "What is diabetes?" during symptom gathering → Bot answers about diabetes, then asks "Now, back to our diagnosis: Are you experiencing any other symptoms?"

#### Symptom Confirmation Logic

1. **User Response Parsing**:
   - `symptom_confirmation_chain` extracts new symptoms or detects "DONE"
   - Handles variations: "yes, i also have a headache" → extracts "headache"
   - Recognizes completion: "no", "that's it", "nothing else" → returns "DONE"

2. **If "DONE"**:
   - Moves to `GATHERING_SEVERITY` state
   - Fills `symptom_queue` with all `confirmed_symptoms`
   - Asks for first symptom's severity: "Okay. On a scale of 1-5, how severe is your [first symptom]?"

3. **If New Symptoms Found**:
   - Applies spelling correction and synonym mapping
   - Adds to `confirmed_symptoms` list
   - Asks: "Got it. Anything else?"
   - Stores question in `last_question` for interrupt handling

**State Transition**: `GATHERING_SYMPTOMS` → `GATHERING_SEVERITY` (when user says "DONE")

---

### State 3: `GATHERING_SEVERITY` State - The "4" Bug Fix

This state is where the **critical "4" bug** is fixed. The bot collects severity ratings (1-5) for each symptom in the queue.

#### Context-Aware Interrupt Handling

Same interrupt logic as `GATHERING_SYMPTOMS`: If user asks a factual question, bot pauses, answers, then re-asks the severity question.

#### The Symptom Queue System

The `symptom_queue` is a **temporary list** that ensures the bot asks for severity ratings in order:

1. **Queue Initialization**: When entering this state, `symptom_queue = confirmed_symptoms.copy()`
2. **Queue Processing**: 
   - Bot asks for severity of `symptom_queue[0]` (first symptom)
   - User provides number (1-5)
   - Bot saves severity to `symptom_severities[current_symptom] = severity`
   - Bot removes symptom from queue: `symptom_queue.pop(0)`
   - If queue not empty: Asks for next symptom's severity
   - If queue empty: All severities collected → Move to `PREDICTING`

#### Input Validation & Looping

**The "4" Bug Fix**: The bot **only accepts numbers 1-5**:

- **Valid Input**: Extracts number using regex `\b([1-5])\b` (handles "4", "it's a 4", "level 4")
- **Invalid Input**: If user types "hello", "seven", or anything non-numeric:
  - Bot **loops** (stays in `GATHERING_SEVERITY` state)
  - Re-asks: "Please provide a valid number between 1 and 5 for the severity of your [symptom]."
  - **Does not crash or change state**

**Key Innovation**: The bot maintains state and loops until valid input is received, ensuring the diagnostic flow is never broken.

**State Transition**: `GATHERING_SEVERITY` → `PREDICTING` (when queue is empty)

---

### State 4: `PREDICTING` State - Final Diagnosis Generation

This state is **not user-interactive** but represents the final phase where the bot generates the diagnostic report.

#### Step 1: Emergency Check (Priority)

**Before generating prediction**, the bot checks for critical symptom combinations:

- **Critical Combinations**:
  - Chest pain (severity 5) → Emergency warning
  - Chest pain (4-5) + Shortness of breath (4-5) → Heart attack warning
  - Difficulty breathing (4-5) → Emergency warning
  - Severe headache (5) → Urgent warning

- **Action**: If emergency detected:
  - Clears session
  - Returns emergency message: "⚠️ EMERGENCY: [Warning message]"
  - Returns to `DEFAULT` state
  - **Skips prediction generation**

#### Step 2: Final AI Call

If no emergency, the bot generates the diagnostic report:

1. **Symptom Data Formatting**: Creates formatted string with all symptoms and severities:
   ```
   - cough: Severity 4/5
   - fever: Severity 3/5
   ```

2. **Prediction Chain Invocation**:
   - Uses `prediction_chain` (Groq LLM with specialized prompt)
   - Prompt instructs: "Provide top 3 probable diseases, confidence scores, precautions, and recommended doctor type"
   - **Critical**: Prompt explicitly forbids markdown formatting

3. **Markdown Cleanup** (Extra Safety):
   - Removes `**bold**`, `*italic*`, `# headers`, `[links]`, `` `code` ``, `__underline__`, `~~strikethrough~~`
   - Ensures clean, plain-text output

#### Step 3: Automatic Session Clear

**After prediction generation**:
- `session.clear()` is called automatically
- All state variables reset
- Bot returns to `DEFAULT` state
- **Next user message is treated as a new query**

**State Transition**: `PREDICTING` → `DEFAULT` (automatic, after prediction)

---

## Technology Stack & Key Processes

### Backend Technologies

#### Python 3.8+
- **Why**: Industry-standard language for AI/ML applications
- **Usage**: Core application logic, state machine, API integrations

#### Flask (Web Framework)
- **Why**: Lightweight, flexible, perfect for session management
- **Key Feature**: Flask sessions enable stateful conversations
- **Usage**: 
  - Web server (`app.py`)
  - Session management (`session['diag_state']`, `session['confirmed_symptoms']`)
  - RESTful API endpoints (`/get` route for chat)

### AI & NLP Technologies

#### LangChain (Main Framework)
- **Why**: Unified framework for building LLM applications
- **Key Components Used**:
  - `ChatPromptTemplate`: Structured prompt management
  - `RunnablePassthrough`: Chain composition
  - `StrOutputParser`: Output parsing
  - `PineconeVectorStore`: Vector database integration
- **Version**: LangChain 1.0+ (latest architecture)

#### Hybrid-AI Approach: Multiple LLMs

**Groq (Primary LLM - Free Tier)**
- **Why**: Extremely fast inference (sub-second responses), free tier with generous limits
- **Model**: `llama-3.1-8b-instant`
- **Usage**: 
  - Symptom parsing
  - Query classification
  - Cluster suggestions
  - General medical Q&A
  - Final predictions
  - Joyful General AI

**OpenAI (Optional - High Quality)**
- **Why**: Superior quality for complex reasoning (if budget allows)
- **Usage**: Alternative LLM provider (configurable via `LLM_PROVIDER`)

**Ollama (Optional - Local)**
- **Why**: Completely free, runs locally, no API keys needed
- **Usage**: Alternative for users who want privacy or offline operation

#### HuggingFace Embeddings
- **Model**: `sentence-transformers/all-MiniLM-L6-v2`
- **Dimensions**: 384
- **Why**: 
  - Lightweight and fast
  - Good quality for medical text
  - Free and open-source
- **Usage**: Generating embeddings for PDF chunks before storing in Pinecone

### Database & Knowledge Base

#### RAG (Retrieval-Augmented Generation)
- **Concept**: Combines information retrieval with LLM generation
- **Process**:
  1. User asks a question (e.g., "What is diabetes?")
  2. System converts question to embedding
  3. Searches Pinecone vector database for similar chunks
  4. Retrieves top 3 most relevant chunks from medical PDF
  5. Passes chunks as context to LLM
  6. LLM generates answer based on retrieved context
- **Why**: Ensures answers are grounded in the medical book, not hallucinated

#### Pinecone (Vector Database)
- **Why**: 
  - Fast similarity search
  - Scalable cloud infrastructure
  - Free tier available
  - Easy integration with LangChain
- **Index Configuration**:
  - Name: `medicalbot`
  - Dimension: 384 (matches HuggingFace embeddings)
  - Metric: Cosine similarity
  - Cloud: AWS (us-east-1)
- **Usage**: Stores all PDF chunk embeddings for fast retrieval

### Data Processing

#### PDF Processing
- **Library**: `PyPDFLoader` (LangChain)
- **Process**: 
  1. Loads PDF from `Data/` directory
  2. Extracts text from all pages
  3. Splits into chunks (500 characters, 20-character overlap)
  4. Generates embeddings
  5. Stores in Pinecone

#### Text Splitting
- **Library**: `RecursiveCharacterTextSplitter`
- **Configuration**:
  - Chunk size: 500 characters
  - Overlap: 20 characters
- **Why**: Balances context preservation with retrieval accuracy

### Frontend Technologies

#### HTML5
- **Structure**: Semantic markup for chat interface
- **Features**: 
  - Responsive design
  - Accessibility support
  - Dynamic tab title cycling

#### CSS3
- **Features**:
  - Modern dark theme with blue-toned gradient
  - Chat bubble animations (fade in, slide up)
  - Input field focus rings
  - Button hover effects
  - Mobile-first responsive design
  - Auto-resizing textarea

#### JavaScript (Vanilla)
- **Features**:
  - AJAX for asynchronous communication
  - Auto-scroll to bottom
  - Typing indicator
  - Message animations
  - Enter key support
  - XSS prevention

### Key Processes

#### 1. Knowledge Base Construction
```
PDF File → Load → Split into Chunks → Generate Embeddings → Store in Pinecone
```

#### 2. Query Processing Flow
```
User Input → Classification → Route to Tool → Generate Response → Return to User
```

#### 3. Diagnostic Flow
```
DEFAULT → GATHERING_SYMPTOMS → GATHERING_SEVERITY → PREDICTING → DEFAULT
```

#### 4. RAG Query Flow
```
User Question → Embedding → Pinecone Search → Retrieve Top 3 Chunks → LLM Generation → Answer
```

---

## Final Project Report Summary (Abstract)

**MediMind: A Stateful AI-Powered Medical Diagnostic Assistant** represents a significant evolution from traditional stateless chatbots to an intelligent, context-aware diagnostic system. This project addresses the critical limitations of stateless architectures—specifically the "4" bug and lost conversational context—by implementing a **Finite State Machine (FSM)** that maintains session memory across multiple user interactions. The system combines **Retrieval-Augmented Generation (RAG)** for knowledge-grounded responses with a **hybrid-AI approach** utilizing Groq's high-speed inference and OpenAI's quality when needed. The core innovation lies in the **Conversational Diagnostic Flow**, a structured multi-step process that guides users through symptom collection, severity assessment, and emergency detection before generating comprehensive diagnostic reports. Built on Flask for session management, LangChain for AI orchestration, and Pinecone for vector search, MediMind demonstrates how stateful architectures can enable complex, multi-turn conversations that feel natural and maintain context. The system's robustness is further enhanced by context-aware interrupt handling, fuzzy symptom matching with synonym support, and a "Joyful General AI" personality that gracefully handles both medical and non-medical queries while maintaining its medical identity. Through comprehensive error handling, input validation, and emergency detection, MediMind provides a production-ready solution that transforms a simple Q&A bot into an intelligent, conversational medical assistant capable of managing sophisticated diagnostic workflows.

---

## Additional Notes

### Project Evolution

This project evolved through multiple iterations:
1. **Initial State**: Simple stateless Q&A bot using RAG
2. **First Upgrade**: Multi-talented agent with router chain and specialized tools
3. **State Machine Implementation**: Introduction of FSM for conversational flow
4. **Bug Fixes**: Master reset, interrupt handling, small talk, formatting cleanup
5. **Hybrid Personality**: Joyful AI with medical pivot
6. **Final Hardening**: Comprehensive QA, error handling, synonym support

### Key Innovations

1. **State Machine Architecture**: Enables multi-turn conversations
2. **Context-Aware Interrupts**: Handles factual questions during diagnostic flow
3. **Symptom Queue System**: Ensures ordered severity collection
4. **Emergency Detection**: Priority check before prediction generation
5. **Hybrid Personality**: Answers everything while maintaining medical focus
6. **Comprehensive Input Validation**: Fuzzy matching, synonym support, spelling correction

### Future Enhancements

Potential improvements for future versions:
- Multi-language support
- Voice input/output
- Integration with electronic health records
- Real-time doctor consultation booking
- Symptom history tracking across sessions
- Advanced emergency detection with ML models

---

**Project Status**: ✅ Complete and Production-Ready

**Last Updated**: 2024

**Author**: MediMind Development Team

