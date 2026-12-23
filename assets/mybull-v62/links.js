/* 铁木牛官网路由。首次接入新站时，将 profile 改为 wordpress 并核对站点根路径。 */
(()=>{
const profile=document.currentScript?.dataset.profile||'public'
const base='https://www.mybull.com/'
const lang='/mybull-preview/zh'
const live={
 compute:'UnmannedFlatbedTruck/list.aspx',appliance:'UnmannedTractor/list.aspx',chemical:'UnmannedForklift/info.aspx?itemid=67',food:'UnmannedFlatbedTruck/info.aspx?itemid=69',daily:'DailyChemicalIndustry/index.aspx','FP20-Ex':'UnmannedForklift/info.aspx?itemid=67',
 airport:'AirportIndustry/index.aspx', auto:'AutomotiveIndustry/index.aspx', solar:'PhotovoltaicIndustry/index.aspx',
 pharma:'yyy/index.aspx', energy:'NewEnergyIndustry/index.aspx', fiber:'ChemicalFiberIndustry/index.aspx', dock:'UnmannedForklift/list.aspx',
 company:'LearnUs/index.aspx', cases:'Solution/list.aspx', solutions:'Solution/list.aspx#solu2',
 contact:'ContactUs/index.aspx', news:'CorporateNews/list.aspx', media:'MediaCoverage/list.aspx',
 products:'UnmannedTractor/list.aspx',tow:'UnmannedTractor/list.aspx',lift:'UnmannedForklift/list.aspx',flat:'UnmannedFlatbedTruck/list.aspx',
 C20:'UnmannedFlatbedTruck/info.aspx?itemid=69',C30:'UnmannedFlatbedTruck/list.aspx',FP20:'UnmannedForklift/info.aspx?itemid=68',
 T40:'UnmannedTractor/info.aspx?itemid=9',T60:'UnmannedTractor/info.aspx?itemid=8',T100:'UnmannedTractor/info.aspx?itemid=1',T250:'UnmannedTractor/list.aspx',T400:'UnmannedTractor/info.aspx?itemid=10',
 en:'en/index.aspx',ja:'jp/index.aspx'
}
const wordpress={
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
const labels={compute:'算力 · 服务器转运',appliance:'家电 · 洗衣机牵引',chemical:'化工 · 防爆叉车搬运',daily:'日化 · 整托装车',food:'食品饮料 · 产线接驳','FP20-Ex':'防爆型无人叉车',airport:'机场 · 货运牵引',auto:'汽车制造解决方案',solar:'光伏行业解决方案',pharma:'医药行业解决方案',energy:'新能源 · 电池包转运',fiber:'化纤行业解决方案',dock:'无人叉车系列',company:'企业简介',
 C20:'TMN-C20 无人平板车',C30:'TMN-C30 · 平板车系列',T60:'TMN-T60 · 6 吨牵引车',T40:'TMN-T40 无人牵引车',T100:'TMN-T100 无人牵引车',T250:'TMN-T250 · 牵引车系列',T400:'TMN-T400 无人牵引车',FP20:'TMN-FP20 无人叉车',
 tow:'无人牵引车',lift:'无人叉车',flat:'无人平板车',products:'产品中心',contact:'联系我们',cases:'客户案例',solutions:'解决方案',news:'企业新闻',media:'媒体报道',en:'English',ja:'日本語'}
if(profile==='wordpress')Object.assign(labels,{T250:'TMN-T250 机场牵引车',C30:'TMN-C30 无人平板车',T60:'TMN-T60-CE 无人牵引车',fiber:'行业解决方案',energy:'新能源 · 电池包转运','FP20-Ex':'TMN-FP20-Ex 防爆叉车'})
const url=key=>profile==='wordpress'&&wordpress[key]?lang+wordpress[key]:new URL(live[key],base).href
window.MyBullHome={url,labels,profile}
})()