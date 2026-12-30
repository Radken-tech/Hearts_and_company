"""Browser smoke test for the static checkout. Run: python3 tests/reader_smoke.py (set CHROMIUM to use an installed browser)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import sys
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

def check():
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT))) as server:
        t = Thread(target=server.serve_forever, daemon=True)
        t.start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
                url = f"http://127.0.0.1:{server.server_port}/"
                page = browser.new_page(viewport={"width":390,"height":844})
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(url, wait_until="domcontentloaded")
                expect(page.locator("#latestShelf article")).to_have_count(6)
                # Every comic gets one card and the same share of the big panel.
                comics = page.evaluate("RADKEN_COMICS.map(c=>c.slug)")
                expect(page.locator("#cards article")).to_have_count(len(comics))
                panels = page.eval_on_selector_all("#panels a", "links=>links.map(a=>a.getAttribute('href').split('/')[0])")
                shares = [panels.count(c) for c in comics]
                assert max(shares) - min(shares) <= 1, f"big panel favours one comic: {shares}"
                assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth"), "home page mobile overflow"
                # Links shared before the site held several comics still open the right issue.
                page.goto(url+"#issue-7"); page.reload()
                expect(page).to_have_url(url+"hearts-and-company/#issue-7")
                expect(page.locator("#readerTitle")).to_have_text("Issue 007: Goat Overboard")
                page.evaluate("localStorage.clear()")
                home = url
                url += "hearts-and-company/"
                page.goto(url, wait_until="domcontentloaded"); page.reload()
                expect(page.locator("#issueGrid article")).to_have_count(60)
                expect(page.get_by_role("heading", name="Same Time Next Week")).to_be_visible()
                assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth"), "mobile overflow"
                link = page.get_by_role("link", name="Read issue 001: The Interview")
                card = link.locator("..")
                assert card.locator("img").get_attribute("src") == "../comics/001/cover.webp"
                link.focus()
                link.press("Enter")
                expect(page).to_have_url(url+"#issue-1")
                expect(page.locator("#readerTitle")).to_be_focused()
                expect(page.locator("#pageLabel")).to_have_text("Page 1 of 4")
                expect(page.locator("#prev")).to_be_disabled()
                # The whole issue saves as one PDF, named after the issue.
                with page.expect_download() as saved:
                    page.locator(".download").click()
                assert saved.value.suggested_filename == "Hearts and Company 001 - The Interview.pdf"
                pdf = Path(saved.value.path()).read_bytes()
                assert pdf.startswith(b"%PDF-") and pdf.count(b"/Type/Page/") == 4, "PDF should hold every page"
                for num in range(1,5):
                    expect(page.locator("#readerStage img")).to_have_attribute("src", f"../comics/001/page-{num:02d}.webp")
                    page.wait_for_function("document.querySelector('#readerStage img')?.naturalWidth > 0")
                    if num < 4:
                        page.keyboard.press("ArrowRight")
                expect(page.locator("#next")).to_have_text("Next: The Date Disaster")
                page.locator("#next").click()
                expect(page).to_have_url(url+"#issue-2")
                expect(page.locator("#pageLabel")).to_have_text("Page 1 of 4")
                page.go_back()
                expect(page.locator("#readerTitle")).to_have_text("Issue 001: The Interview")
                for num in range(2,5):
                    page.keyboard.press("ArrowRight")
                page.keyboard.press("ArrowLeft")
                expect(page.locator("#pageLabel")).to_have_text("Page 3 of 4")
                page.keyboard.press("Escape")
                expect(page.locator("#reader")).to_be_hidden()
                expect(link).to_be_focused()
                expect(link).to_contain_text("Issue 1, read")
                page.reload()
                resume = page.locator("#startLink")
                expect(resume).to_have_text("Continue: The Interview")
                resume.click()
                expect(page.locator("#pageLabel")).to_have_text("Page 3 of 4")
                page.goto(home)
                expect(page.locator("#cards a[href='hearts-and-company/#continue']")).to_have_text("Continue: The Interview")
                page.locator("#cards a[href='hearts-and-company/#continue']").click()
                expect(page.locator("#pageLabel")).to_have_text("Page 3 of 4")
                page.locator("#readerStage img").click()
                expect(page.locator("#readerStage")).to_have_class("reader-stage zoom")
                page.locator("#closeReader").click()
                page.goto(url+"#issue-50")
                expect(page.locator("#pageLabel")).to_have_text("Page 1 of 4")
                for num in range(3):
                    page.locator("#next").click()
                expect(page.locator("#next")).to_have_text("Next: The Runaway Tent")
                page.locator("#next").click()
                expect(page).to_have_url(url+"#issue-51")
                expect(page.locator("#pageLabel")).to_have_text("Page 1 of 10")
                for num in range(1,11):
                    page.wait_for_function("document.querySelector('#readerStage img')?.naturalWidth > 0")
                    expect(page.locator("#pageLabel")).to_have_text(f"Page {num} of 10")
                    if num<10: page.locator("#next").click()
                page.goto(url+"#issue-60")
                for num in range(9): page.locator("#next").click()
                expect(page.locator("#pageLabel")).to_have_text("Page 10 of 10")
                expect(page.locator("#next")).to_be_disabled()
                page.goto(url+"#issue-1")
                expect(page.locator("#readerTitle")).to_have_text("Issue 001: The Interview")
                assert not errors, errors
                browser.close()
        finally:
            server.shutdown()
    print("Passed: home page, old links, mobile layout, issue catalog, all pages, keyboard, resume, direct links.")

if __name__ == "__main__":
    check()
