import sys

def main():
    data = sys.stdin.read().strip()
    response = f"Hello (stdin), {data}"
    print(response)

if __name__ == "__main__":
    main()
