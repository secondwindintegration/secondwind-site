"""Make a copy of index.html for each page (prices.html, about.html ...) with that page's
own title, description and link, so Google and Facebook see the right details for every page.
Netlify runs this on every deploy (see netlify.toml), so only ever edit index.html."""
import html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://secondwindintegration.com'
PAGES = {
    'services': ('What we do | Second Wind Integration',
                 'What we set up for shop owners: a website chat helper, missed-call text back, invoice reminders, social posts and email replies, all on your own accounts and approved by you.'),
    'prices': ('How pricing works | Second Wind Integration',
               'How our pricing works: a free Shop Tech Check over Zoom, then a written quote for your business. 50% deposit, no lock-in, Care plans month to month. Founding Shop places available.'),
    'projects': ('Past projects | Second Wind Integration',
                 "What we set up and look after for Julia's Fabric Boutique: a new website and online shop, online bookings, rewards, email list, weekly posts and cart reminders."),
    'about': ('About Jake | Second Wind Integration',
              'Meet Jake McGrath from Second Wind Integration. We help shop owners all over Australia get hours back every week, over Zoom, and you can always ring us.'),
    'contact': ('Contact Jake | Second Wind Integration',
                'Ring Jake on 0417 813 548, send us a message, or book a free Shop Tech Check over Zoom. We reply by the next business day.'),
    'start': ('Less paperwork after closing time | Second Wind Integration',
              "Book a free 30-minute Zoom chat with Jake. We'll look at where your hours go and show you what we'd set up, using the tools you already have."),
    'privacy': ('Privacy policy | Second Wind Integration',
                'How Second Wind Integration collects, uses and looks after your information, under the Australian Privacy Principles.'),
    'terms': ('Terms of service | Second Wind Integration',
              'Our terms: written quotes, the 50% deposit, cancelling and refunds, month-to-month Care plans, AI drafts that wait for your OK, and your rights under Australian Consumer Law.'),
    'learn': ('AI tips and guides | Second Wind Integration',
              'Free AI tips and practical guides for small business owners: keeping your business information safe in ChatGPT and Claude, missed calls, invoice reminders and quick time-savers.'),
    'missed-call-text-back': ('Missed calls: how to stop losing customers | Second Wind Integration',
                              "Can't answer the phone while you're serving or on a job? How missed-call text back works, example texts you can copy, and what you can do yourself today."),
    'invoice-reminders': ('Invoice reminders: get paid on time | Second Wind Integration',
                          'A simple invoice reminder schedule, wording you can copy, and how to use the reminders already built into Xero and MYOB, so you get paid without the awkward chasing.'),
    'ai-business-plans': ('Is ChatGPT or Claude safe for business information? | Second Wind Integration',
                          "Personal vs business AI plans: whether ChatGPT and Claude use your chats for training, what business plans add, how to turn training off, and what never to type in."),
    'ai-prompt-recipe': ('The 6-part AI prompt recipe | Second Wind Integration',
                         'Why AI posts sound bland and how to fix it: the 6-part prompt recipe (task, context, persona, output, example, approach) with a shop example, a 40-second video and a recipe to save.'),
    'email-templates': ('Save your top 5 answers as email templates | Second Wind Integration',
                        'Answer the same customer questions in one click: the five email templates worth saving first, and how to set them up in Gmail and Outlook.'),
    'batch-facebook-posts': ('Batch a week of Facebook posts in 30 minutes | Second Wind Integration',
                             'Write a week of Facebook posts in one sitting and schedule them in Meta Business Suite. Easy post ideas for shops, and where AI can help.'),
    'christmas-pickup-reminders': ('Christmas order and lay-by pick-up reminders | Second Wind Integration',
                                   'Three habits that keep Christmas orders and lay-bys under control, with example pick-up texts and a note on the lay-by rules.'),
}

src = (ROOT / 'index.html').read_text(encoding='utf-8')

def sub(pattern, repl, text):
    out, n = re.subn(pattern, lambda m: repl, text, count=1)
    if n != 1:
        raise SystemExit(f'build_pages: could not find {pattern!r} in index.html')
    return out

for pid, (title, desc) in PAGES.items():
    t, d, url = html.escape(title), html.escape(desc), f'{SITE}/{pid}'
    page = src
    page = sub(r'<title>[^<]*</title>', f'<title>{t}</title>', page)
    page = sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d}">', page)
    page = sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t}">', page)
    page = sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{d}">', page)
    page = sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">', page)
    page = sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', page)
    # show this page (not the homepage) before any script runs
    page = sub(r'<main class="page" id="home">', '<main class="page" id="home" hidden>', page)
    page = sub(rf'<main class="page" id="{pid}" hidden>', f'<main class="page" id="{pid}">', page)
    (ROOT / f'{pid}.html').write_text(page, encoding='utf-8')
    print('built', f'{pid}.html')

# 404.html: Netlify shows this (with a real "not found" status) for any address that doesn't exist
page = src
page = sub(r'<html lang="en-AU">', '<html lang="en-AU" data-not-found>', page)
page = sub(r'<title>[^<]*</title>', '<title>Page not found | Second Wind Integration</title>\n<meta name="robots" content="noindex">', page)
page = sub(r'<link rel="canonical" href="[^"]*">\n', '', page)
page = sub(r'<main class="page" id="home">', '<main class="page" id="home" hidden>', page)
page = sub(r'<main class="page" id="not-found" hidden>', '<main class="page" id="not-found">', page)
(ROOT / '404.html').write_text(page, encoding='utf-8')
print('built 404.html')
