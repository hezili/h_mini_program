Component({
  data: {
    selected: 0,
    color: "#060606",
    selectedColor: "#CB0709",
    list: [
      {
        show: false,
        "pagePath": "/pages/workbench/workbench",
        "text": "工作台",
        "iconPath": "/images/tab_work.png",
        "selectedIconPath": "/images/tab_work_active.png"
      },
      {
        show: false,
        "pagePath": "/pages/mine/mine",
        "text": "我的",
        "iconPath": "/images/tab_mine.png",
        "selectedIconPath": "/images/tab_mine_active.png"
      }
    ],
  },
  //组件的生命周期函数
  lifetimes: {
    attached() {
      this.getFunction()
    },
  },
  methods: {
    getFunction() {
      let menuList = wx.getStorageSync('menuList') || []
      let list = this.data.list.map(it => {
        it.show = menuList.find(v => v.resource == it.pagePath) ? true : false
        return it
      })
      this.setData({
        list: list
      })
    },
    switchTab(e) {
      const data = e.currentTarget.dataset
      wx.switchTab({
        url:data.path
      })
    },
  }
})