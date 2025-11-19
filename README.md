<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1i-LXRQ48nIu-ryIrhzhbuAeu76tgkZb2

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
# Receipt Jar 🏺

**The AI-Powered Expense Companion for Digital Nomads & Freelancers.**

Receipt Jar is a modern, mobile-first web application designed to take the pain out of travel reimbursements. Whether you are buying street food in rural China or paying for a coworking space in Berlin, Receipt Jar captures, organizes, and reports your expenses with a single click.

## 🚀 Features

*   **🧠 AI-Powered Extraction:** Uses Google's **Gemini 2.5 Flash** model to instantly extract Merchant Name, Total, Date, Currency, and Category from any receipt image (handles Simplified Chinese, English, and global currencies).
*   **📸 Snap & Organize:** Group your receipts into specific "Jars" (Folders) based on trips or projects.
*   **🌏 Multi-Currency Support:** Automatically detects and categorizes expenses in CNY, USD, EUR, JPY, and more.
*   **📄 One-Click PDF Reports:** Generates professional reimbursement reports including:
    *   Financial Summary & Category Breakdown.
    *   Grand Totals by Currency.
    *   Attached images of every receipt for proof of purchase.
*   **🔒 Local-First Privacy:** All data is stored in your browser's LocalStorage. No external database.
*   **🔑 Bring Your Own Key:** Built to be free forever by allowing users to input their own free Google Gemini API Key.

## 🛠️ Tech Stack

*   **Frontend:** React 19, TypeScript
*   **Styling:** Tailwind CSS (Glassmorphism & Slate UI)
*   **AI:** Google GenAI SDK (`@google/genai`)
*   **PDF Generation:** jsPDF & jsPDF-AutoTable
*   **Icons:** Lucide React

## 🏁 Getting Started

### Prerequisites

You will need a Google Gemini API Key. You can get one for free at [Google AI Studio](https://aistudio.google.com/).

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/receipt-jar.git
    ```
2.  Navigate to the project directory:
    ```bash
    cd receipt-jar
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Start the development server:
    ```bash
    npm start
    ```

## 💡 How to Use

1.  Open the app and go to **Settings**.
2.  Enter your **Gemini API Key** (stored locally on your device).
3.  Create a new **Jar** for your trip (e.g., "Shanghai Client Visit").
4.  Snap photos of receipts. The AI will automatically fill in the details.
5.  Click **Generate Report** to download a comprehensive PDF for your accountant.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
