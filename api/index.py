import sys
import os

# 백엔드 모듈 경로 바인딩
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.main import app

# Vercel Serverless Function entrypoint
app = app
