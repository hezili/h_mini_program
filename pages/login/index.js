import {
  Encrypt
} from "@/utils/crypto";
import request from "@/utils/request";
import {
  showLoading,
  hideLoading,
  showToast
} from "@/utils/util";
import {
  getMenu
} from "@/utils/menu.js";
Page({
  data: {
    account: '',
    password: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    if (options.autoLogin !== '0') {
      if (wx.getStorageSync("jwt") && wx.getStorageSync("userInfo")) {
        this.readyData()
        return;
      }
    }
  },


  // 登录
  login() {
    let {
      account,
      password
    } = this.data;
    wx.setStorageSync('account', account)
    wx.setStorageSync('password', password)
    wx.login({
      success: (res) => {
        let params = {
          account: Encrypt(account),
          password: Encrypt(password),
          checkCode: res.code,
          type: 9,
        };
        this.handleRequest(params)
      },
    })
  },

  // 请求登录接口
  handleRequest(params) {
    showLoading();
    request
      .form("/crm-mdm/v1/rbac/login", params)
      .then((res) => {
        hideLoading()
        if (res.success) {
          const loginInfo = res.data
          wx.setStorageSync("loginInfo", loginInfo);
          wx.setStorageSync("jwt", loginInfo.jwt);
          if (loginInfo.isBindOpenId === "Y") {
            if (loginInfo.isCurrentLoginUserBindOpenId === 'Y') {
              this.readyData()
            } else {
              wx.showModal({
                title: '提示',
                content: '当前登录账号与绑定微信号不符，是否换绑到当前微信号?',
                cancelText: '取消',
                confirmText: '立即绑定',
                complete: (res) => {
                  if (res.cancel) {
                    this.readyData()
                  }
                  if (res.confirm) {
                    this.bindWx()
                  }
                }
              })
            }
          } else {
            wx.showModal({
              title: '提示',
              content: '当前账户未绑定微信，请绑定后登录！',
              cancelText: '取消',
              confirmText: '立即绑定',
              complete: (res) => {
                if (res.cancel) {}
                if (res.confirm) {
                  this.bindWx()
                }
              }
            })
          }
        }
      })
      .catch(() => {
        hideLoading()
      });
  },

  // 绑定微信
  bindWx() {
    wx.login({
      success: (res) => {
        request.post("/crm-mdm/v1/wxAuthorization/terUserBindWx", {
          code: res.code,
        }).then(res => {
          if (res.success) {
            showToast("绑定成功")
            setTimeout(() => {
              this.readyData()
            }, 1000)
          }
        })
      },
    })
  },

  // 数据准备（登录成功后跳转首页）
  readyData: function () {
    showLoading('数据准备中...')
    // 获取用户详情
    request.get("/crm-mdm/v1/terminalUser/terminalUser/findByLogin", {}).then(res => {
      if (res.success && res.result) {
        let userInfo = res.result || {}
        // 取出terminalList中第一个终端
        if (userInfo.terminalList && userInfo.terminalList.length) {
          userInfo.terminalCode = userInfo.terminalList[0].terminalCode
          userInfo.terminalName = userInfo.terminalList[0].terminalName
        }
        wx.setStorageSync('userInfo', userInfo)
        // 获取菜单
        getMenu().then(() => {
          hideLoading();
          let menuList = wx.getStorageSync('menuList') || []
          if (menuList && menuList.length) {
            wx.switchTab({
              url: menuList[0].resource,
            })
          } else {
            showToast("未获取到菜单列表")
            wx.removeStorageSync('jwt')
            wx.removeStorageSync('userInfo')
          }
        }).catch(error => {
          console.log('err', error);
          hideLoading()
          wx.removeStorageSync('jwt')
          wx.removeStorageSync('userInfo')
        })
      }
    })
  },

  // 获取输入框值
  getValue(e) {
    const key = e.currentTarget.dataset.key;
    this.setData({
      [key]: e.detail.value
    });
  },

  onShow() {
    this.setData({
      account: wx.getStorageSync('account'),
      password: wx.getStorageSync('password'),
    })
  },
});
