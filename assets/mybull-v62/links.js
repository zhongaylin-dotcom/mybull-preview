/* MyBull scene links and signs. The page determines the locale, the script URL determines the deployment prefix. */
(()=>{
const script=document.currentScript
const locale=({ja:'ja',zh:'zh',en:'en'})[(document.documentElement.lang||'zh').toLowerCase().split('-')[0]]||'en'
const base=script?.dataset.siteRoot ?? (script?.src && new URL(script.src).pathname.startsWith('/mybull-preview/')?'/mybull-preview':'')
const prefix=base.replace(/\/$/,'')+(locale==='en'?'':'/'+locale)
const routes={
 compute:'/autonomous-flatbed-amrs/3-ton-roller-flatbed-tmn-c30/',appliance:'/autonomous-tow-tractors/4-ton-all-weather-tmn-t40/',chemical:'/solutions/chemical-explosion-proof/',food:'/autonomous-flatbed-amrs/2-ton-roller-flatbed-tmn-c20/',daily:'/autonomous-tow-tractors/10-ton-cabless-tmn-t100/','FP20-Ex':'/autonomous-forklifts/explosion-proof-forklift-tmn-fp20-ex/',
 airport:'/solutions/airport-cargo-towing/',auto:'/solutions/automotive-manufacturing/',solar:'/solutions/photovoltaic-new-energy/',
 pharma:'/solutions/pharmaceutical-cleanroom/',energy:'/solutions/automotive-manufacturing/',fiber:'/solutions/',dock:'/autonomous-forklifts/',
 company:'/about/',contact:'/contact/',cases:'/#cases',solutions:'/solutions/',products:'/products/',news:'/resources/#news',media:'/resources/#news',
 tow:'/autonomous-tow-tractors/',lift:'/autonomous-forklifts/',flat:'/autonomous-flatbed-amrs/',
 C20:'/autonomous-flatbed-amrs/2-ton-roller-flatbed-tmn-c20/',C30:'/autonomous-flatbed-amrs/3-ton-roller-flatbed-tmn-c30/',
 FP20:'/autonomous-forklifts/2-ton-outdoor-counterbalance-tmn-fp20/',T40:'/autonomous-tow-tractors/4-ton-all-weather-tmn-t40/',
 T60:'/autonomous-tow-tractors/6-ton-ce-certified-tmn-t60-ce/',T100:'/autonomous-tow-tractors/10-ton-cabless-tmn-t100/',
 T250:'/autonomous-tow-tractors/25-ton-airport-cargo-tmn-t250/',T400:'/autonomous-tow-tractors/40-ton-heavy-duty-tmn-t400/'
}
const labels={
 zh:{compute:'算力 · 服务器转运',appliance:'家电 · 洗衣机牵引',chemical:'化工 · 防爆叉车搬运',daily:'日化 · 整托装车',food:'食品饮料 · 产线接驳',airport:'机场 · 货运牵引',energy:'新能源 · 电池包转运',company:'企业简介',C20:'TMN-C20 无人平板车',C30:'TMN-C30 无人平板车',T60:'TMN-T60-CE 无人牵引车',T40:'TMN-T40 无人牵引车',T100:'TMN-T100 无人牵引车',T250:'TMN-T250 机场牵引车',FP20:'TMN-FP20 无人叉车','FP20-Ex':'TMN-FP20-Ex 防爆叉车'},
 en:{compute:'Server transport',appliance:'Appliance manufacturing',chemical:'Chemical handling',daily:'Household goods',food:'Food and beverage',airport:'Airport cargo',energy:'Battery pack transport',company:'About MyBull',C20:'TMN-C20 flatbed AMR',C30:'TMN-C30 flatbed AMR',T60:'TMN-T60-CE tow tractor',T40:'TMN-T40 tow tractor',T100:'TMN-T100 tow tractor',T250:'TMN-T250 airport tow tractor',FP20:'TMN-FP20 forklift','FP20-Ex':'TMN-FP20-Ex · Explosion-proof'},
 ja:{compute:'サーバー搬送',appliance:'家電製造・洗濯機搬送',chemical:'化学品の防爆搬送',daily:'日用品の積み込み',food:'食品・飲料のライン搬送',airport:'空港貨物のけん引',energy:'バッテリーパック搬送',company:'企業情報',C20:'TMN-C20 無人平台車',C30:'TMN-C30 双方向AGV',T60:'TMN-T60-CE 無人牽引車',T40:'TMN-T40 無人牽引車',T100:'TMN-T100 無人牽引車',T250:'TMN-T250 空港用牽引車',FP20:'TMN-FP20 無人フォークリフト','FP20-Ex':'TMN-FP20-Ex 防爆フォークリフト'}
}
const signs={
 zh:{'AIR CARGO':'航空货运','BATTERY   /   OUT':'电池包出库','BATTERY   /   IN':'电池包入库'},
 en:{'化工月台':'CHEMICALS','算力设备   /   IDC':'DATA CENTER','日化成品':'HOME CARE','家电':'APPLIANCES','饮品包装线':'BEVERAGES','A   接货':'A · IN','B   卸货':'B · OUT'},
 ja:{'AIR CARGO':'航空貨物','BATTERY   /   OUT':'バッテリー出庫','BATTERY   /   IN':'バッテリー入庫','化工月台':'化学品搬入口','算力设备   /   IDC':'データセンター','日化成品':'日用品','家电':'家電','饮品包装线':'飲料包装ライン','A   接货':'A   入荷','B   卸货':'B   出荷'}
}
const alt={
 zh:'铁木牛无人车在机场、新能源、家电、食品、算力、日化与化工场景协同作业',
 en:'MyBull autonomous vehicles moving airport cargo, batteries, appliances, beverages, servers, household goods and chemicals.',
 ja:'空港貨物、電池、家電、飲料、サーバー、日用品、化学品を搬送する MyBull の無人搬送車。'
}
window.MyBullHome={url:key=>prefix+routes[key],labels:labels[locale],profile:'wordpress',locale,signs:signs[locale],alt:alt[locale],posterSuffix:locale==='zh'?'':'-'+locale}
})()
