var config = require('config.js')
var QQMapWX = require('qqmap-wx-jssdk.js')

function init() {
  let _this = this
  _this.qqMap = new QQMapWX({
    key: config.mapkey
  })

  // 获取当前位置经纬度
  _this.getLocation = (params = {}) => {
    wx.showLoading({
      title: '定位中...',
      mask: true
    })

    return new Promise((resolve, reject) => {
      console.log('params>>>', params);
      wx.getLocation({
        ...params,
        type: 'gcj02',
        altitude: true,
        isHighAccuracy: true,
        highAccuracyExpireTime: 4000,
        success: (res) => {
          wx.hideLoading();
          resolve(res)
        },
        fail: (err) => {
          wx.hideLoading()
          console.log('err', err);

          const errMsg = err && err.errMsg ? err.errMsg : '';
          const isAuthDeny = errMsg.indexOf('auth deny') > -1 || errMsg.indexOf('auth denied') > -1;
          if (isAuthDeny) {
            wx.showModal({
              title: '提示',
              content: '请允许小程序获取您的定位，以便进行相关业务操作',
              confirmText: '授权',
              success: function (modalRes) {
                if (!modalRes.confirm) {
                  wx.showToast({
                    title: '您未授权地理位置权限，请返回上一页或退出小程序重试',
                    icon: 'none'
                  })
                  reject(err)
                  return
                }

                wx.openSetting({
                  success: function (authRes) {
                    if (authRes.authSetting && authRes.authSetting['scope.userLocation']) {
                      wx.showLoading({
                        title: '定位中...',
                        mask: true
                      })
                      wx.getLocation({
                        ...params,
                        type: 'gcj02',
                        altitude: true,
                        isHighAccuracy: true,
                        highAccuracyExpireTime: 4000,
                        success: (locationRes) => {
                          wx.hideLoading();
                          resolve(locationRes)
                        },
                        fail: (locationErr) => {
                          wx.hideLoading()
                          wx.showToast({
                            title: '定位失败，请退出小程序重试',
                            icon: 'none'
                          })
                          reject(locationErr)
                        }
                      })
                    } else {
                      wx.showToast({
                        title: '您未授权地理位置权限，请返回上一页或退出小程序重试',
                        icon: 'none'
                      })
                      reject(err)
                    }
                  },
                  fail: function (settingErr) {
                    wx.showToast({
                      title: '打开设置失败，请稍后重试',
                      icon: 'none'
                    })
                    reject(settingErr)
                  }
                })
              },
            })
            return;
          }

          wx.showModal({
            title: '提示',
            content: `定位失败，${JSON.stringify(err)}`,
            showCancel: false
          })
          reject(err)
        }
      })
    })
  }

  // 经纬度转换成地址
  _this.reverseGeocoder = (latitude, longitude) => {
    return new Promise((resolve, reject) => {
      _this.qqMap.reverseGeocoder({
        location: {
          latitude: latitude,
          longitude: longitude
        },
        success: (res) => {
          resolve(res)
        },
        fail: (err) => {
          reject(err)
        },
      })
    })
  }

  // 经纬度转换成地址
  _this.reverseGeocoderNew = (latitude, longitude) => {
    return new Promise((resolve, reject) => {
      _this.qqMap.reverseGeocoder({
        location: {
          latitude: latitude,
          longitude: longitude
        },
        success: (res) => {
          if (res.result) {
            let ac = res.result.address_component || {};
            let adcode = res.result.ad_info ?
              res.result.ad_info.adcode || '' :
              '';
            let town = res.result.address_reference ?
              res.result.address_reference.town || {} :
              {};
            let obj = {
              latitude: latitude,
              longitude: longitude,
              province: ac.province,
              provinceCode: adcode ? adcode.substring(0, 2) + '0000' : '',
              city: ac.city,
              cityCode: adcode ? adcode.substring(0, 4) + '00' : '',
              district: ac.district,
              districtCode: adcode || '',
              street: town.title,
              streetCode: town.id,
              address: res.result.formatted_addresses.recommend || res.result.address,
              originData: res.result
            };
            resolve(obj)
          } else {
            reject(res)
          }
        },
        fail: (err) => {
          reject(err)
        },
      })
    })
  }

  // 提供由地址描述到位置坐标的转换，与 reverseGeocoder 过程相反
  _this.geocoder = (address) => {
    return new Promise((resolve, reject) => {
      _this.qqMap.geocoder({
        address: address,
        success: function (res) {
          resolve(res)
        },
        fail: function (error) {
          reject(error)
        }
      })
    })
  }

  // 验证定位是否已授权
  _this.checkLocation = () => {
    const data = _this.data || {};
    const hasLongitude = data.longitude !== undefined && data.longitude !== null && data.longitude !== '';
    const hasLatitude = data.latitude !== undefined && data.latitude !== null && data.latitude !== '';

    if (!hasLongitude || !hasLatitude) {
      wx.getSetting({
        success: (res) => {
          if (res.authSetting['scope.userLocation'] === false) {
            wx.showModal({
              title: '提示',
              content: '需要获取您的地理位置，是否允许？',
              confirmText: '允许',
              cancelText: '不允许',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  wx.openSetting()
                }
              }
            })
          } else {
            wx.showModal({
              title: '提示',
              content: '请重试或者检查手机 GPS 位置服务是否打开',
              showCancel: false
            })
          }
        },
      })
      return false
    }
    return true
  }
}

module.exports = {
  init: init
};
