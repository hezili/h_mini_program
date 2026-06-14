console.log('__wxConfig.envVersion', __wxConfig.envVersion)
/**
 * 测试环境appid: wxf2a49b2fd840f8ff
 * 正式环境appid: wxf2a49b2fd840f8ff
 * __wxConfig.envVersion: release正式版 trial体验版 develop开发版
 */

/* 服务器域名 */
let api = __wxConfig.envVersion === 'release' ? 'https://crm2-test.sitejiu.com' : 'https://crm2-test.sitejiu.com'

/* 图片域名地址，默认服务器域名，按业务需要可以修改 */
let imgApi = api

const config = {
  baseURL: api,
  imgPrefix: imgApi,
  imgUrl: `${imgApi}/crm-venus/v1/venus/images/`, // 图片访问半路径
  baseUploadUrl: `${api}/crm-venus/v1/venus/files/fileUpload/default`, // 上传图片路径
  baseDownloadUrl: `${api}/crm-venus/v1/venus/files/download`, // 下载图片路径
  mapkey: 'CE2BZ-JLFEU-532VJ-GVZJ5-ZGWGO-W6FNI', // 腾讯地图mapKey
}
module.exports = config;
