# MediMind: A Stateful AI-Powered Medical Diagnostic Assistant

**MediMind** is a next-generation medical chatbot designed to solve the "statelessness" problem found in traditional AI assistants. By implementing a **Finite State Machine (FSM)** and **Retrieval-Augmented Generation (RAG)**, it provides a context-aware, reliable, and medically grounded diagnostic experience.

---

## 🚀 Key Features

* **Stateful AI Doctor**: Uses Flask sessions and an FSM to track your diagnostic journey across multiple turns, effectively fixing the "4 Bug" (misinterpreting severity ratings as isolated inputs).


* **Hybrid-AI Architecture**: Combines **Groq's** lightning-fast inference for real-time routing with **Pinecone-backed RAG** for factual medical accuracy.


* **Knowledge Grounding**: Answers factual medical questions by retrieving information directly from an authoritative medical PDF.


* **Safety First**: Includes a high-priority **Emergency Check** that detects critical symptom combinations (like severe chest pain) and alerts the user immediately, bypassing the normal prediction chain.


* **Interrupt Handling**: Gracefully handles off-topic questions mid-diagnosis, answering them and then resuming the diagnostic flow exactly where it left off.

---

## 🛠️ System Architecture

The system is built on a modular stack:

* **Backend**: Python & Flask (State Management).


* **AI Orchestration**: LangChain 1.0+.


* **Vector Database**: Pinecone.


* **Inference**: Groq (High-speed LLM).


* **Embeddings**: HuggingFace `all-MiniLM-L6-v2`.

---

## 📸 Snapshots & Demo

### 1. Initial Symptom Intake

The bot greets the user and begins the diagnostic process by extracting symptoms with fuzzy matching and synonym correction.

> <img width="548" height="621" alt="image" src="https://github.com/user-attachments/assets/242e2bc3-9e77-4abd-9c9d-296cd8179351" />
>
> *(Description: Shows the initial welcome message and the user reporting a fever.)*

### 2. Contextual Severity Collection

The FSM ensures each symptom is assigned a severity rating (1-5) using an ordered Symptom Queue.

> <img width="508" height="534" alt="image" src="https://github.com/user-attachments/assets/157b4f42-db43-40a8-b3b2-07dd14b9fb9d" />
>
> *(Description: Shows the bot asking for the severity of fever and cough sequentially.)*

### 3. Final Diagnostic Report

Once data is collected, the system generates a structured report including most likely conditions, confidence scores, and "Red Flags".

> <img width="509" height="589" alt="image" src="https://github.com/user-attachments/assets/aaa47b2a-a81b-4f59-aacf-7e1584d19aa3" />
>
> *(Description: Shows the final diagnosis for Common Cold with precautions and doctor recommendations.)*

### 4. RAG & Knowledge Retrieval

The user can ask factual questions grounded in the provided medical PDF at any time.

> <img width="509" height="589" alt="image" src="https://github.com/user-attachments/assets/d887c69e-05c1-47c7-9bb6-d565ba115326" />
>
> *(Description: Shows the bot answering questions about acupuncture or acupressure using RAG.)*

---

## ⚙️ Installation

1. **Clone the Repository**:
```bash
git clone https://github.com/your-username/medimind.git
cd medimind

```

2. **Set up Environment**:
```bash
conda create -n medimind python=3.8
conda activate medimind
pip install -r requirements.txt
[cite_start]``` [cite: 397, 398]

```


3. **Configure API Keys**: Create a `.env` file in the root directory and add your keys:


```env
PINECONE_API_KEY=your_key
GROQ_API_KEY=your_key

```


4. **Prepare the Knowledge Base**:
* Place your medical PDF in the `/Data/` directory.


* Build the vector index: `python store_index.py`.




5. **Run the App**:
```bash
python app.py
[cite_start]``` [cite: 403]
[cite_start]Access the UI at `http://localhost:8080`[cite: 404].


```



---

## 🔮 Future Scope

* **Clinical Integration**: Linking with Electronic Health Records (EHR) via FHIR.


* **Security**: Implementing Client-Side Encryption (CSE) for HIPAA/GDPR compliance.


* **Multimodal**: Adding Voice and Image analysis for skin conditions.

