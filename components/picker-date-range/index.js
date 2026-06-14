import dayjs from 'dayjs'

Component({
  options: {
    styleIsolation: 'shared',
  },
  /**
   * 组件的属性列表
   */
  properties: {
    // 开始日期
    startDate: {
      type: String,
      value: ''
    },
    // 结束日期
    endDate: {
      type: String,
      value: ''
    },
    // 是否显示重置按钮
    showReset: {
      type: Boolean,
      value: true
    },
    // 重置按钮文本
    resetText: {
      type: String,
      value: '重置'
    },
    // 日期分隔符
    separator: {
      type: String,
      value: '至'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    currentStartDate: '',
    currentEndDate: '',
    showStartPicker: false,
    showEndPicker: false,
    // vant-calendar 需要时间戳格式
    minDateValue: null,
    maxDateValue: null
  },

  lifetimes: {
    attached: function () {
      this.initDateRange()
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 初始化日期范围
    initDateRange() {
      // 初始化日期范围（3年前到今天）
      const now = new Date()
      const threeYearsAgo = new Date()
      threeYearsAgo.setFullYear(now.getFullYear() - 3)
      // 设置为当年1月1日
      threeYearsAgo.setMonth(0)
      threeYearsAgo.setDate(1)

      this.setData({
        minDateValue: threeYearsAgo.getTime(),
        maxDateValue: now.getTime()
      })
    },

    // 选择开始日期
    openStartCalendar() {
      this.setData({
        showStartPicker: true
      })
    },

    // 选择结束日期
    openEndCalendar() {
      this.setData({
        showEndPicker: true
      })
    },

    // 开始日期确认
    onStartDateConfirm(event) {
      const timestamp = event.detail
      const formattedDate = dayjs(timestamp).format('YYYY-MM-DD')

      this.setData({
        currentStartDate: formattedDate,
        showStartPicker: false
      }, () => {
        this.triggerEvent('change', {
          startDate: this.data.currentStartDate,
          endDate: this.data.currentEndDate
        })
      })
    },

    // 结束日期确认
    onEndDateConfirm(event) {
      const timestamp = event.detail
      const formattedDate = dayjs(timestamp).format('YYYY-MM-DD')

      this.setData({
        currentEndDate: formattedDate,
        showEndPicker: false
      }, () => {
        this.triggerEvent('change', {
          startDate: this.data.currentStartDate,
          endDate: this.data.currentEndDate
        })
      })
    },

    // 关闭日期选择器
    onClose() {
      this.setData({
        showStartPicker: false,
        showEndPicker: false
      })
    },

    // 清除开始日期
    clearStartDate() {
      this.setData({
        currentStartDate: ''
      }, () => {
        this.triggerEvent('change', {
          startDate: '',
          endDate: this.data.currentEndDate
        })
      })
    },

    // 清除结束日期
    clearEndDate() {
      this.setData({
        currentEndDate: ''
      }, () => {
        this.triggerEvent('change', {
          startDate: this.data.currentStartDate,
          endDate: ''
        })
      })
    },

    // 重置日期范围
    onReset() {
      this.setData({
        currentStartDate: '',
        currentEndDate: ''
      }, () => {
        this.triggerEvent('reset', {
          startDate: '',
          endDate: ''
        })
        this.triggerEvent('change', {
          startDate: '',
          endDate: ''
        })
      })
    },

    // 获取当前日期范围
    getDateRange() {
      return {
        startDate: this.data.currentStartDate,
        endDate: this.data.currentEndDate
      }
    },

    // 设置日期范围（外部调用）
    setDateRange(startDate, endDate) {
      this.setData({
        currentStartDate: startDate,
        currentEndDate: endDate
      })
    }
  }
})
