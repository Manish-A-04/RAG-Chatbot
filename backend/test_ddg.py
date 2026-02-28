from duckduckgo_search import DDGS
try:
    results = DDGS().text("Python", max_results=3, backend="html")
    print("HTML BACKEND SUCCESS: ", len(results), "results")
except Exception as e:
    print("HTML ERROR: ", e)

try:
    results = DDGS().text("Python", max_results=3, backend="lite")
    print("LITE BACKEND SUCCESS: ", len(results), "results")
except Exception as e:
    print("LITE ERROR: ", e)
