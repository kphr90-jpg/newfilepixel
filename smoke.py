from playwright.sync_api import sync_playwright
from os import environ
from base64 import b64encode
from pathlib import Path

base = environ.get('TEST_URL', 'http://127.0.0.1:3000')

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(base_url=base, viewport={'width':1440,'height':1000})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('/')
    page.get_by_role('button',name='Enter storefront').wait_for()
    page.locator('#intro img').evaluate('(img) => img.decode()')
    page.screenshot(path='work/intro.png')
    page.get_by_role('button',name='Enter storefront').click()
    page.locator('#intro').wait_for(state='hidden')
    page.screenshot(path='work/home.png', full_page=True)
    page.locator('#search input').fill('Ronin')
    page.locator('.suggest').get_by_text('Crimson Ronin').click()
    page.get_by_role('heading',name='Crimson Ronin').wait_for()
    page.select_option('[name=size]','A3')
    assert '299' in page.locator('.variant-price').inner_text()
    page.locator('.productform').get_by_role('button',name='Add to bag').click()
    page.get_by_role('status').get_by_text('Added to your bag.').wait_for()
    page.get_by_role('link',name='Shopping bag').click()
    page.get_by_role('link',name='Checkout').click()
    page.locator('[name=name]').fill('Preview Customer')
    page.locator('[name=phone]').fill('9876543210')
    page.locator('[name=terms]').check()
    page.get_by_role('button',name='Continue in preview').click()
    page.get_by_role('heading',name='Delivery address').wait_for()
    for key,value in {'house':'42','street':'Market Road','city':'Chennai','district':'Chennai','state':'Tamil Nadu','pin':'600001'}.items():
        page.locator('[name='+key+']').fill(value)
    page.get_by_role('button',name='Place order').click()
    page.get_by_role('heading',name='Thank you!').wait_for()
    order = page.locator('main p').inner_text().split()[1]
    page.locator('main').get_by_role('link',name='My orders').click()
    page.get_by_role('heading',name=order).wait_for()
    assert page.request.get('/api/order/'+order+'/invoice').ok
    assert page.request.get('/api/admin/dashboard').status == 403
    ticket = page.request.post('/api/tickets', data={'subject':order,'body':'Checking print status'}).json()['id']
    admin = browser.new_page(base_url=base)
    admin.goto('/admin')
    admin.get_by_role('button',name='Enter demo admin').click()
    admin.get_by_role('heading',name='Dashboard').wait_for()
    assert admin.request.post('/api/admin/orders',data={'id':order,'status':'Printing'}).ok
    assert page.request.get('/api/notifications').json()[0]['status']=='Printing'
    assert admin.request.post('/api/ticket/'+ticket,data={'body':'Now printing','status':'Pending'}).ok
    assert page.request.get('/api/ticket/'+ticket).json()['messages'][-1]['body']=='Now printing'
    logo = admin.request.get('/api/bootstrap').json()['settings']['logo']
    assert admin.request.post('/api/admin/settings', data={'promo':'Preview promotion','logo':'','banner':''}).ok
    assert admin.request.get('/api/bootstrap').json()['settings']['logo'] == logo
    original = b64encode(Path('public/assets/ronin.webp').read_bytes()).decode()
    draft = {'name':'Test print','price':120,'original':180,'stock':5,'category':'Anime','image':'data:image/webp;base64,'+original,'published':False}
    upload = admin.request.post('/api/admin/posters', data=draft)
    assert upload.ok, upload.text()
    poster = upload.json()['id']
    assert all(item['id']!=poster for item in page.request.get('/api/catalogue').json()['posters'])
    assert admin.request.post('/api/admin/posters', data={**draft,'id':poster,'image':'','published':True}).ok
    assert any(item['id']==poster for item in page.request.get('/api/catalogue').json()['posters'])
    mobile=browser.new_page(base_url=base, viewport={'width':390,'height':844},is_mobile=True,device_scale_factor=1,has_touch=True)
    mobile.goto('/')
    mobile.get_by_role('button',name='Skip intro').click()
    mobile.locator('#intro').wait_for(state='hidden')
    assert mobile.evaluate('document.documentElement.scrollWidth === innerWidth')
    mobile.screenshot(path='work/mobile.png',full_page=True)
    assert not errors,errors
    print('Passed desktop and mobile intro, search, dynamic pricing, bag, sign-in, checkout, invoice, admin authorization, order updates, and support messaging.')
