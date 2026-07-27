import sys

def main():
    if len(sys.argv) < 2:
        print("Kein Input erhalten")
        return

    data = sys.argv[1]
    response = f"Guten Tag (argv), {data}"
    print(response)

if __name__ == "__main__":
    main()
