// components/navigation/index.js
Component({
  options: {
    multipleSlots: true // 在组件定义时的选项中启用多slot支持
  },
  // 页面的初始数据
  data: {
    // 状态栏高度
    statusBarHeight: null,
    // 导航栏高度
    navBarHeight: null
  },
  properties: {
    // 是否显示回退图标
    backIcon: {
      type: Boolean,
      value: true
    },
    // 标题
    title: {
      type: String,
      value: ''
    },
    // 背景色
    navBgc: {
      type: String,
      value: 'var(--background-color)'
    },
    // 字体颜色
    navColor: {
      type: String,
      value: '#000'
    },
    // 是否展示导航栏占位cover
    showCover: {
      type: Boolean,
      value: true
    }
  },
  lifetimes: {
    // 此生命周期在组件实例进入页面节点树时执行
    attached() {
      // 判断获取微信小程序胶囊API是否可用
      if (wx.canIUse('getMenuButtonBoundingClientRect')) {
        // 获取状态栏高度(电量时间通知等信息)  单位px
        let sysInfo = wx.getSystemInfoSync();
        // 获取微信小程序胶囊布局位置信息
        let rect = wx.getMenuButtonBoundingClientRect();
        // 通过下列公式保证胶囊位于除状态栏外的竖向中间位置，多机型适配
        // (胶囊上部全部高度-状态栏高度)*2 + 胶囊高度 = 导航栏高度（不包含状态栏）
        let navBarHeight = (rect.top - sysInfo.statusBarHeight) * 2 + rect.height;
        this.setData({
          statusBarHeight: sysInfo.statusBarHeight,
          navBarHeight: navBarHeight
        })
      } else {
        wx.showToast({
          title: '您的微信版本过低，界面可能会显示不正常',
          icon: 'none',
          duration: 4000
        });
      }
    }
  },
  methods: {
    // 回退图标或返回文字
    back() {
      //此处可依照需求自行扩展其他跳转形式，如tabbar,指定页面等等，本次仅演示回退
      wx.navigateBack()
    },
  },
})
