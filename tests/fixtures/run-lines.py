"""Runs the Python lines of snippets-py.js for tests/snippets-more.test.mjs. It reads [{ code, before, show, stdin, argv }] and prints what each one wrote, as JSON."""
import contextlib, io, json, os, sys, tempfile

jobs = json.load(sys.stdin)
answers = []
for job in jobs:
    with tempfile.TemporaryDirectory() as folder:
        os.chdir(folder)
        sys.path.insert(0, folder)
        names, out = {"__name__": "__main__", "__file__": os.path.join(folder, "script.py")}, io.StringIO()
        sys.stdin, sys.argv = io.StringIO(job.get("stdin", "")), ["script.py", *job.get("argv", [])]
        with contextlib.redirect_stdout(out):
            try:
                exec(job.get("before", ""), names)
                for code in job["code"]:
                    exec(code, names)
                for show in job.get("show", []):
                    print(repr(eval(show, names)))
            except SystemExit as end:
                print("ended", end.code)
            except Exception as error:
                print("ERROR", type(error).__name__, error)
        answers.append(out.getvalue())
        sys.path.remove(folder)
        os.chdir("/")
print(json.dumps(answers), file=sys.__stdout__)
