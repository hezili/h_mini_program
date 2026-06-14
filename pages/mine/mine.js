import {getNode} from "@/utils/util"
Page({
  data: {
    menuList: [],
    userInfo: {},
  },

  onLoad() {},

  onShow() {
    const menuNode = getNode(wx.getStorageSync('menuList'), 'CRM2026042300001002')
    this.setData({
      userInfo: wx.getStorageSync('userInfo') || {},
      menuList: menuNode ? menuNode.children || [] : [],
    })
  },

  handleGopage(e) {
    const {
      item,
    } = e.currentTarget.dataset
    wx.navigateTo({
      url: item.resource
    })
  },

  // 退出登录
  loginOut() {
    wx.showModal({
      title: '提示',
      content: '是否确认退出登录？',
      complete: (res) => {
        if (res.confirm) {
          let password = wx.getStorageSync('password')
          let account = wx.getStorageSync('account')
          wx.clearStorageSync()
          wx.setStorageSync('password', password)
          wx.setStorageSync('account', account)
          wx.reLaunch({
            url: '/pages/login/index',
          })
        }
      }
    })
  },
})