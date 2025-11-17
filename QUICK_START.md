# 🚀 Quick Start Guide - Free LLM Setup

## ⚡ Fastest Setup (Groq - Recommended)

**Perfect for project submissions!**

### Step 1: Get Free Groq API Key
1. Go to: **https://console.groq.com**
2. Sign up (free, no credit card needed)
3. Go to "API Keys" section
4. Click "Create API Key"
5. Copy your key

### Step 2: Update .env File
Add these lines to your `.env` file:
```bash
GROQ_API_KEY=your_groq_api_key_here
LLM_PROVIDER=groq
```

### Step 3: Install & Run
```bash
# Install dependencies (if not already done)
pip install -r requirements.txt

# Run the project
python app.py
```

**That's it!** Your chatbot will now use Groq's free, super-fast LLM! 🎉

---

## 🏠 Alternative: Ollama (100% Free, Local)

If you prefer to run everything locally:

### Step 1: Install Ollama
- Visit: **https://ollama.ai**
- Download and install for your OS

### Step 2: Download a Model
```bash
ollama pull llama3.1
```

### Step 3: Update .env File
```bash
LLM_PROVIDER=ollama
OLLAMA_MODEL=llama3.1
```

### Step 4: Run
```bash
python app.py
```

---

## 📋 Current .env File Should Look Like:

```bash
# Required
PINECONE_API_KEY=your_pinecone_key

# LLM Provider (choose one)
LLM_PROVIDER=groq  # or 'ollama' or 'openai'

# Groq (if using Groq)
GROQ_API_KEY=your_groq_key

# Ollama (if using Ollama)
OLLAMA_MODEL=llama3.1

# OpenAI (optional, if you have credits)
OPENAI_API_KEY=your_openai_key
```

---

## ✅ Verification

After running `python app.py`, you should see:
```
Using Groq (Free Tier - Very Fast!)
✓ RAG chain initialized successfully with GROQ
```

Then open: **http://localhost:8080**

Ask: **"What is acne?"** and you should get an answer! 🎯

---

## 🆘 Need Help?

See `FREE_LLM_SETUP.md` for detailed instructions and troubleshooting.

