import sys

def main():
    if len(sys.argv) < 2:
        print("No input argument")
        return

    data = sys.argv[1]
    response = f"Hello (argv), {data}"
    print(response)

if __name__ == "__main__":
    main()
