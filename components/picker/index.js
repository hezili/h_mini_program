Component({
  /**
   * 组件支持的事件
   * confirm: 点击确定按钮时触发。e.detail为选择的数据
   * cancel: 点击取消按钮时触发。
   */
  /**
   * 组件的属性列表
   */
  properties: {
    // 弹窗开关
    visible: {
      type: Boolean,
      value: false
    },
    // 是否多选
    multiple: {
      type: Boolean,
      value: false
    },
    // 选择器标题
    title: {
      type: String,
      value: "请选择"
    },
    // 数据源array/object array
    range: {
      type: Array,
      value: []
    },
    /**
     * 设置默认勾选的值
     * 
     * 比如range为[{code: '11', name: '测1'},{code: '22', name: '测2'},{code: '33', name: '测3'}]
     * 
     * 单选：如果要默认勾选第二项。value可以传
     * 22或者{code: '22', name: '测2'}或者[{code: '22', name: '测2'}]
     * 
     * 多选：如果要默认勾选第一项和第三项。value可以传
     * 11,33或者['11', '33']或者[{code: '11', name: '测1'},{code: '33', name: '测3'}]
     */
    value: {
      type: Array,
      optionalTypes: [Array, String, Object],
      value: []
    },
    // 当range是一个Object Array时必传。通过rangeKeyValue来指定Object中rangeKeyValue的值作为选择器唯一键值
    rangeKeyValue: {
      type: String,
      value: ''
    },
    // 当range是一个Object Array时必传。通过rangeKeyLabel来指定Object中rangeKeyValue的值作为选择器显示内容
    rangeKeyLabel: {
      type: String,
      value: ''
    },
    // 内容显示高度, 80%或者600rpx;
    height: {
      type: String,
      value: '60%'
    }
  },
  // 监听
  observers: {
    visible: function (val) {
      // 在visible被设置时执行
      if (val) {
        this.init()
      }
    }
  },
  // 组件生命周期
  lifetimes: {
    // 在组件实例进入页面节点树时对有回调的数据进行处理
    attached: function () {},
    // 在组件实例被从页面节点树移除时执行
    detached: function () {},
  },
  // 组件所在页面的生命周期函数
  pageLifetimes: {
    show: function () {},
    hide: function () {
      // 父级页面隐藏时关闭弹窗
      this.cancelHandle()
    },
    resize: function () {},
  },
  /**
   * 组件的初始数据
   */
  data: {
    list: [],
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 获取数据
    init() {
      // 处理值，方便判断勾选状态
      let dval = this.data.value
      let checkedCodes = []
      if(dval){
        if(Array.isArray(dval)) {
          // 数组
          dval.forEach(v => {
            if(typeof(v) === 'string') {
              checkedCodes.push(v)
            }else {
              checkedCodes.push(v[this.data.rangeKeyValue])
            }
          })
        } else if (typeof(dval) === 'string') {
          // 字符串
          checkedCodes = dval.split(',')
        } else if (typeof(dval) === 'object') {
          // 对象
          checkedCodes = [dval[this.data.rangeKeyValue]]
        }
      }
      console.log('value', dval)
      console.log('checkedCodes', checkedCodes)

      let arr = []
      this.data.range.forEach(v => {
        if(typeof(v) === 'string') {
          arr.push({
            value: v,
            checked: checkedCodes.includes(v)
          })
        } else {
          arr.push({
            ...v,
            checked: checkedCodes.includes(v[this.data.rangeKeyValue])
          })
        }
      })
      this.setData({
        list: arr
      })
    },
    // 选择
    selectHandle(e) {
      const index = e.currentTarget.dataset.index
      let arr = this.data.list
      if (!this.data.multiple) {
        arr.forEach(v => {
          v.checked = false
        })
      }
      arr[index].checked = !arr[index].checked
      this.setData({
        list: arr
      })
    },
    // 取消
    cancelHandle() {
      this.setData({
        visible: false
      })
      this.triggerEvent('cancel')
    },
    // 确定
    confirmHandle() {
      const arr = this.data.list.filter(v => {
        return v.checked
      })
      if (arr.length === 0) {
        wx.showToast({
          title: '请先选择数据',
          icon: 'none'
        })
        return
      }
      this.setData({
        visible: false
      })
      this.triggerEvent('confirm', arr)
    },
    // 防止页面滚动
    preventHandle() {
      return false
    },
  }
})