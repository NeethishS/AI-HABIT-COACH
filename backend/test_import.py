
import sys
import os
sys.path.append(os.getcwd())

try:
    from api import sessions
    print("Import successful")
except Exception as e:
    print(f"Import failed: {e}")
