import request from "@/utils/request"
import { baseUploadUrl, baseDownloadUrl } from "@/utils/config"
import { showToast, showLoading, hideLoading, getVenusImage } from '@/utils/util';
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    type: {
      type: String,
      value: 'all'
    },
    maxCount: {
      type: Number,
      value: 1
    },
    maxSize: {
      type: Number,
      value: 3072
    },
    disabled: {
      type: Boolean,
      value: false
    },
    fileList: {
      type: Array,
      value: [],
      observer: function (val) {
        if (val && val.length) {
          let uploadFileList = []
          for (let i = 0; i < val.length; i++) {
            let item = val[i];
            uploadFileList.push({ ...item });
          }
          this.setData({ uploadFileList })
        } else {
          this.setData({ uploadFileList: [] })
        }
      }
    },
  },

  /**
   * 组件的初始数据
   */
  data: {
    uploadFileList: []
  },

  /**
   * 组件的方法列表
   */
  methods: {
    preview(e) {
      const { item } = e.currentTarget.dataset;
      var lastIndex = item.originalFileName.lastIndexOf('.');
      if (lastIndex != -1) {
        const prefix = item.originalFileName.substring(lastIndex + 1);
        if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf'].includes(prefix)) {
          const fileUrl = `${baseDownloadUrl}/${item.fileCode}.${prefix}`
          showLoading();
          wx.downloadFile({
            url: fileUrl,
            fileType: prefix,
            success: dRes => {
              wx.openDocument({
                filePath: dRes.tempFilePath,
                showMenu: true,
                complete: (openRes) => {
                  hideLoading()
                }
              })
            }
          })
        } else if (['mp4'].includes(prefix)) {
          showLoading()
          request.get('/crm-venus/v1/venus/preview', {
            fileCode: item.fileCode
          }).then(res => {
            hideLoading();
            if (res.success) {
              const { result } = res;
              wx.previewMedia({
                sources: [{ url: result.url, type: 'video' }],
              })
            }
          })
        } else if (["jpg", "jpeg", "png", "gif", "ico"].includes(prefix)) {
          const url = getVenusImage(item.fileCode);
          wx.previewImage({
            current: url,
            urls: [url]
          })
        }
      }
    },
    getFileList: function () {
      let { uploadFileList } = this.data
      this.triggerEvent('getFileList', { fileList: uploadFileList })
    },
    delClick(e) {
      const { index } = e.currentTarget.dataset;
      let { uploadFileList } = this.data;
      uploadFileList.splice(index, 1)
      this.setData({ uploadFileList })
      this.triggerEvent('getFileList', { fileList: uploadFileList })
    },
    // 上传
    uploadFile(files) {
      const { uploadFileList, maxCount } = this.data
      // 检查是否达到最大数量限制
      if (uploadFileList.length >= maxCount) {
        showToast(`最多只能上传${maxCount}个文件`);
        return;
      }

      if (files && files.length > 0) {
        showLoading('上传中...')
        wx.uploadFile({
          url: baseUploadUrl,
          filePath: files[0].path,
          name: 'file',
          header: {
            loginUserToken: wx.getStorageSync('cookie'),
            jwt: wx.getStorageSync('jwt'),
            'Content-Type': 'multipart/form-data'
          },
          success: res => {
            wx.hideLoading()
            if (res.statusCode == 200) {
              let data = JSON.parse(res.data)
              if (data.responseCode == '0' && data.success) {
                if (data.data && data.data.length > 0) {
                  data.data.map(m => {
                    const it = {
                      ...m,
                      fileCode: m.id,
                      originalFileName: files[0].name,
                    }
                    uploadFileList.push(it)
                  })
                  this.setData({ uploadFileList }, this.getFileList)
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
            hideLoading()
            showToast('上传图片服务器异常！')
          }
        })
      }
    },
    upload() {
      const { uploadFileList, maxCount, type, maxSize } = this.data

      // 检查是否达到最大数量限制
      if (uploadFileList.length >= maxCount) {
        showToast(`最多只能上传${maxCount}个文件`);
        return;
      }

      wx.chooseMessageFile({
        count: 1,
        type,
        success: res => {
          const tempFile = res.tempFiles[0];
          if (tempFile.size > maxSize * 1024) {
            return showToast(`文件大小不能超过${maxSize}KB`)
          }
          this.uploadFile(res.tempFiles)
        },
        fail: err => {
          console.log(err, 'err')
        }
      })
    },
  }
})
