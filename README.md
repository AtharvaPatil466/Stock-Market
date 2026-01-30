# Anti Gravity Project 🚀

A comprehensive, full-stack educational and analytical platform combining real-time financial data visualization with interactive scientific simulations. This project demonstrates advanced capabilities in diverse domains, from high-frequency stock market tracking to immersive 3D biological and physical experiments.

## 🌟 Key Features

### 📈 Stock Market Analytics
- **Real-Time Data**: Live market tracking powered by Yahoo Finance API.
- **Advanced Visualization**: Interactive Heatmaps with sector filtering and volatility indicators.
- **Technical Charting**: Professional-grade Candlestick and Heikin Ashi charts with zoom and pan capabilities.
- **Smart Search**: Efficient, searchable dropdowns for rapid stock selection.

### 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 (via Vite)
- **Styling**: TailwindCSS, CSS Modules
- **Animation**: Framer Motion
- **Visualization**: Recharts, D3.js

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Database integration via Prisma ORM
- **API**: Yahoo Finance API integration for real-time market data
- **Security**: JWT Authentication (ready)

## 🚀 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites
- Node.js (v18+ recommended)
- Python 3.8+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd anti-gravity-project
   ```

2. **Install Frontend Dependencies**
   ```bash
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd server_python
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   cd ..
   ```

### Running the Application

1. **Start the Backend Server**
   Open a terminal and run:
   ```bash
   cd server_python
   source venv/bin/activate
   python main.py
   # API runs on port 3000 (default)
   ```

2. **Start the Frontend Development Server**
   Open a new terminal tab and run:
   ```bash
   npm run dev
   # App runs on http://localhost:5173
   ```

## 📄 License
This project is licensed under the MIT License.
