#!/usr/bin/env python3
"""
Backend Server Startup Script
"""

import sys
import os
from pathlib import Path

# Add the current directory to Python path
current_dir = Path(__file__).parent
sys.path.insert(0, str(current_dir))

# Set environment variables
os.environ['PYTHONPATH'] = str(current_dir)

if __name__ == "__main__":
    import uvicorn
    from app.main import app
    
    print("Starting Genomics Platform Backend Server...")
    print(f"Python path: {sys.path[0]}")
    print("Server will be available at: http://localhost:8000")
    print("API documentation: http://localhost:8000/docs")
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )







