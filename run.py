"""Launch FORMA on localhost."""
import os
from server import create_server

host = os.environ.get("FORMA_HOST", "127.0.0.1")
port = int(os.environ.get("FORMA_PORT", "8000"))
server = create_server(host, port)
print(f"FORMA is running at http://{host}:{port}")
print(f"SQLite database: {server.forma_store.db_path}")
print("Local storage: SQLite database and browser cache.")
print("Optional Firebase Cloud Sync is available when the web config and authorized domains are set up.")
try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nShutting down FORMA...")
finally:
    server.server_close()
