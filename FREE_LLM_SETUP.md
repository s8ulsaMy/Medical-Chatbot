# Free LLM Setup Guide

This project now supports **3 LLM providers**, including **2 completely free options**!

## 🆓 Free Options

### Option 1: Groq (Recommended - Easiest & Fastest) ⚡

**Why Groq?**
- ✅ **Completely FREE** with generous limits
- ✅ **Extremely fast** responses (uses GPU acceleration)
- ✅ **No installation** required - just an API key
- ✅ **Perfect for project submissions**

**Setup Steps:**

1. **Get Free API Key:**
   - Visit: https://console.groq.com
   - Sign up (free, no credit card needed)
   - Go to API Keys section
   - Create a new API key]
   - Copy the key

2. **Add to .env file:**
   ```bash
   GROQ_API_KEY=your_groq_api_key_here
   LLM_PROVIDER=groq
   ```

3. **Install dependencies:**
   ```bash
   pip install langchain-groq
   ```

4. **Run the project:**
   ```bash
   python app.py
   ```

**That's it!** Groq is now your LLM provider. It's super fast and free!

---

### Option 2: Ollama (100% Free, Runs Locally) 🏠

**Why Ollama?**
- ✅ **100% FREE** - no API keys, no limits
- ✅ **Runs on your computer** - complete privacy
- ✅ **No internet required** after setup
- ✅ **Multiple models available**

**Setup Steps:**

1. **Install Ollama:**
   - Visit: https://ollama.ai
   - Download and install for your OS (Mac/Windows/Linux)
   - Open terminal/command prompt

2. **Download a model:**
   ```bash
   ollama pull llama3.1
   ```
   (This downloads ~4.7GB - one-time download)
   
   Other good models:
   ```bash
   ollama pull mistral      # Smaller, faster
   ollama pull llama2       # Alternative
   ```

3. **Start Ollama:**
   - Ollama runs automatically after installation
   - Or run: `ollama serve` in terminal

4. **Add to .env file:**
   ```bash
   LLM_PROVIDER=ollama
   OLLAMA_MODEL=llama3.1  # or mistral, llama2, etc.
   ```

5. **Install dependencies:**
   ```bash
   pip install langchain-ollama
   ```

6. **Run the project:**
   ```bash
   python app.py
   ```

**Note:** First response might be slower as the model loads, but subsequent responses are fast!

---

## 💰 Paid Option (If you have credits)

### Option 3: OpenAI

If you have OpenAI credits, you can use it:

1. **Add to .env file:**
   ```bash
   OPENAI_API_KEY=your_openai_key_here
   LLM_PROVIDER=openai
   ```

---

## 📝 Complete .env File Example

```bash
# Pinecone (Required for vector database)
PINECONE_API_KEY=your_pinecone_key

# LLM Provider Selection (choose one)
LLM_PROVIDER=groq  # Options: 'groq', 'ollama', or 'openai'

# Groq (if using Groq)
GROQ_API_KEY=your_groq_key

# Ollama (if using Ollama)
OLLAMA_MODEL=llama3.1

# OpenAI (if using OpenAI - optional)
OPENAI_API_KEY=your_openai_key
```

---

## 🚀 Quick Start (Recommended: Groq)

1. **Get Groq API key:** https://console.groq.com
2. **Update .env:**
   ```bash
   GROQ_API_KEY=your_key_here
   LLM_PROVIDER=groq
   ```
3. **Install:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Run:**
   ```bash
   python store_index.py  # First time only
   python app.py
   ```

---

## 📊 Comparison

| Feature | Groq | Ollama | OpenAI |
|---------|------|--------|--------|
| **Cost** | FREE | FREE | Paid |
| **Speed** | ⚡⚡⚡ Very Fast | ⚡ Fast | ⚡⚡ Fast |
| **Setup** | Easy (API key) | Medium (install) | Easy (API key) |
| **Internet** | Required | Not required | Required |
| **Privacy** | Cloud | Local | Cloud |
| **Best For** | Project submissions | Privacy-focused | Production |

---

## 🎯 Recommendation for Project Submission

**Use Groq** - It's the easiest, fastest, and completely free. Perfect for demos and submissions!

---

## ❓ Troubleshooting

### Groq Issues:
- **"API key not found"**: Make sure GROQ_API_KEY is in your .env file
- **Rate limits**: Groq free tier is generous, but if you hit limits, wait a minute

### Ollama Issues:
- **"Connection refused"**: Make sure Ollama is running (`ollama serve`)
- **"Model not found"**: Pull the model first (`ollama pull llama3.1`)
- **Slow responses**: First response is always slower, subsequent ones are fast

### General Issues:
- Make sure you've run `python store_index.py` first to create the Pinecone index
- Check that all dependencies are installed: `pip install -r requirements.txt`

---

## 📚 Additional Resources

- **Groq Console:** https://console.groq.com
- **Ollama Website:** https://ollama.ai
- **Ollama Models:** https://ollama.ai/library

---

**Happy coding! 🎉**

