/**
 * 全局搜索栏组件 - 用于主题背景区域内的搜索框
 */
Component({
  properties: {
    placeholder: {
      type: String,
      value: '请输入关键字搜索'
    },
    value: {
      type: String,
      value: ''
    }
  },

  data: {},

  methods: {
    onInput(e) {
      const val = e.detail.value
      this.setData({ value: val })
      this.triggerEvent('input', { value: val })
    },
    onSearch() {
      this.triggerEvent('search', { value: this.data.value })
    }
  }
})
