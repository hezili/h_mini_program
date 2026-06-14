const app = getApp();
import config from '@/utils/config';
import {
  showToast,
  showLoading,
  hideLoading,
  dateFormat,
  getVenusImage
} from '@/utils/util.js'
import request from "@/utils/request"
var location = require('@/utils/location')
/**
 * 上传图片
 */
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 上传的最大张数
    maxCount: {
      type: Number,
      value: 1
    },
    // 上传图片列表
    fileList: {
      type: Array,
      value: []
    },
    // 能否预览图片
    preview: {
      type: Boolean,
      value: true
    },
    // 选择图片的来源，album相册，camera相机
    capture: {
      type: Array,
      value: ['album', 'camera']
    },
    // 所选的图片的尺寸，original原图，compressed压缩图
    sizeType: {
      type: Array,
      value: ['original', 'compressed']
    },
    // 是否添加水印
    addWater: {
      type: Boolean,
      value: false
    },
    waterConfig: {
      type: Object,
      value: {
        getTime_now: true,
        location: true,
        operator: true
      }
    },
    disabled: {
      type: Boolean,
      value: false
    },
    // 取证时传入这个进来需要校验位置
    activityCode: {
      type: String,
      value: ''
    }
  },

  observers: {
    fileList: function (newValue) {
      this.setData({
        fileData: newValue || []
      })
    },
  },
  /**
   * 组件的初始数据
   */
  data: {
    downloadUrl: config.imgUrl,
    fileData: [],
    otherParams: {
      address: "",
      time: "",
    },
    watermarkType: app.globalData.watermarkType, //图片水印类型
  },

  /**
   * 组件的生命周期
   */
  lifetimes: {
    ready() {
      const { waterConfig } = this.data;
      if (waterConfig.operator) {
        const userInfo = wx.getStorageSync('userInfo') || {};
        this.data.otherParams.operatorName = userInfo.terminalName || ''
      } else {
        this.data.otherParams.operatorName = ''
      }
      // 引入地理位置授权
      location.init.apply(this, []);
    },
  },
  /**
   * 组件的方法列表
   */
  methods: {
    getWaterTime(file) {
      let time = "";
      showLoading();
      request.get("/crm-mdm/v1/dictionary/dictdata/findByDictTypeCodeList", {}).then(res => {
        hideLoading();
        if (this.data.waterConfig.getTime_now && res.timestamp) {
          time = dateFormat('YYYY-mm-dd HH:MM:SS', res.timestamp)
        }
        this.setData({
          ["otherParams.time"]: time,
        }, () => {
          this.afterRead(file)
        })
      })
    },
    // 点击选择图片
    upload: function () {
      let {
        maxCount,
        fileData,
        sizeType,
        capture,
        addWater,
        waterConfig
      } = this.data;
      let length = maxCount - fileData.length
      if (length > 0) {
        maxCount = length
      } else {
        wx.showToast({
          title: `最多可上传${maxCount}张图片`,
          icon: 'none'
        })
        return false
      }
      wx.chooseImage({
        count: maxCount, // 最多可以选择的图片张数
        sizeType: sizeType, // original原图，compressed压缩图
        sourceType: capture, // album相册，camera相机
        success: res => {
          if (addWater && waterConfig.getTime_now) {
            this.getWaterTime(res.tempFiles);
          } else {
            this.afterRead(res.tempFiles)
          }
        }
      })
    },
    afterRead: function (files) {
      let {
        fileData,
        addWater,
        waterConfig,
        activityCode
      } = this.data;
      let num = 0
      let url = config.baseUploadUrl
      if (addWater && waterConfig.location) {
        showLoading('定位中...')
        this.getLocation().then(lRes => {
          if (activityCode) {
            request.post('/crm-tpm/v1/applet/evidence/immediatelyTakePhotoValidate', {
              activityCode,
              latitude: lRes.latitude,
              longitude: lRes.longitude
            }).then(checkRes => {
              if (checkRes.success) {
                this.reverseGeocoder(lRes.latitude, lRes.longitude).then(aRes => {
                  hideLoading()
                  this.setData({
                    ['otherParams.address']: aRes.result.address
                  })
                  this.uploadFile(files, num, url, fileData)
                })
              }
            })
          } else {
            this.reverseGeocoder(lRes.latitude, lRes.longitude).then(aRes => {
              hideLoading()
              this.setData({
                ['otherParams.address']: aRes.result.address
              })
              this.uploadFile(files, num, url, fileData)
            })
          }
        })
      } else {
        this.uploadFile(files, num, url, fileData)
      }
    },

    // 上传
    uploadFile: function (files, num, url, fileList) {
      let { otherParams, watermarkType, addWater } = this.data;
      let watermarkStr = '';
      let obj = {};
      if (addWater) {
        watermarkStr = `markimage|uploadType=${watermarkType}|markValue=${otherParams.operatorName ? `${otherParams.operatorName}<br>` : ""}${otherParams.time ? `${otherParams.time}<br>` : ""}${otherParams.address ? `${otherParams.address}<br> ` : ""}`
      }
      if (addWater) {
        obj.special = watermarkStr;
      }
      if (files && files.length > 0) {
        showLoading('上传中...')
        files.map(v => {
          num = num + 1
          wx.uploadFile({
            url: url,
            filePath: v.path,
            name: 'file',
            header: {
              loginUserToken: wx.getStorageSync('cookie'),
              jwt: wx.getStorageSync('jwt'),
              'Content-Type': 'multipart/form-data'
            },
            formData: { ...obj },
            success: res => {
              if (num == files.length) wx.hideLoading()
              if (res.statusCode == 200) {
                let data = JSON.parse(res.data)
                if (data.responseCode == '0' && data.success) {
                  if (data.data && data.data.length > 0) {
                    data.data.map(m => {
                      const it = {
                        ...m,
                        fileCode: m.id,
                        relativeLocal: m.relativeLocal,
                        fileName: m.fileName,
                        address: otherParams.address || ''
                      }
                      fileList.push(it)
                    })
                    this.setData({
                      fileData: fileList,
                    })
                    this.getFileList()
                  }
                } else if (data.responseCode == 401) {
                  showToast(data.message)
                  wx.removeStorageSync('cookie');
                  wx.removeStorageSync('jwt');
                  setTimeout(() => {
                    wx.reLaunch({
                      url: '/pages/login/login',
                    })
                  }, 500)
                } else {
                  showToast(data.message)
                }
              } else {
                hideLoading()
                showToast('上传图片服务器异常！')
              }
            },
            fail: (err) => {
              console.log('upLoaderr', err);
              hideLoading()
              showToast('上传图片服务器异常！')
            }
          })
        })
      }
    },

    // 图片删除
    deleteImg: function (e) {
      let index = e.currentTarget.dataset.index;
      this.data.fileData.splice(index, 1);
      this.setData({
        fileData: this.data.fileData,
      })
      this.getFileList()
    },

    // 获得上传后图片列表
    getFileList: function () {
      let fileList = this.data.fileData
      this.triggerEvent('getFileList', {
        fileList: fileList
      })
    },

    // 预览图片
    perview: function (e) {
      if (!this.data.preview) return false
      let item = e.currentTarget.dataset.item
      let fileList = this.data.fileData
      let imgList = fileList.map(v => {
        return getVenusImage(v.fileCode)
      })
      if (!item.url && item.fileCode) {
        item.url = getVenusImage(item.fileCode)
      }
      if (!item.fileCode) return false
      wx.previewImage({
        current: item.url,
        urls: imgList
      })
    },
  }
})
