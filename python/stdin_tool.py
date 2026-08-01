import sys
import json
from cubesandbox import Sandbox

def main():
    raw = sys.stdin.read().strip()

    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        data = {"input": raw}

    sandbox = Sandbox()
    result = sandbox.run_python(f"""
import json
data = {json.dumps(data)}
response = {{
    "greeting": f"Hello, {{data.get('name', data.get('input', 'Unknown'))}}",
    "length": len(data.get('input', ''))
}}
print(json.dumps(response))
""")

    print(result.stdout)

if __name__ == "__main__":
    main()

