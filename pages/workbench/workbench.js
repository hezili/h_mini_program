import { getNode } from "@/utils/util"

Page({
  data: {
    menuList: [],
  },

  onShow() {
    const menuNode = getNode(wx.getStorageSync('menuList'), "CRM2026042300001001")
    this.setData({
      menuList: menuNode ? menuNode.children || [] : []
    })
  },

  handleGopage(e) {
    const { item } = e.currentTarget.dataset
    if (item.resource) {
      wx.navigateTo({ url: item.resource })
    }
  }
})
