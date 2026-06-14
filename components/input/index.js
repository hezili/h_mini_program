Component({

  /**
   * 组件的属性列表
   */
  properties: {
    value: {
      type: [String, Object],
      value: ''
    },
    type: {
      type: String,
      value: 'text'
    },
    placeholder: {
      type: String,
      value: ''
    },
    clearable: {
      type: Boolean,
      value: true
    },
    password: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    showEye: false
  },

  /**
   * 组件的方法列表
   */
  methods: {
    inputHandle(e) {
      this.triggerEvent('input', {
        value: e.detail.value
      })
    },
    changeHandle(e) {
      this.triggerEvent('change', {
        value: e.detail.value
      })
    },
    clearall() {
      this.triggerEvent('input', {
        value: null
      })
    },
    changeEye() {
      this.setData({
        showEye: !this.data.showEye
      })
    }
  }
})