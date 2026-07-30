import sys
import json

def main():
    raw = sys.stdin.read().strip()

    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        data = {"input": raw}

    response = {
        "greeting": f"Hello, {data.get('name', data.get('input', 'Unknown'))}",
        "length": len(raw)
    }

    print(json.dumps(response))

if __name__ == "__main__":
    main()

