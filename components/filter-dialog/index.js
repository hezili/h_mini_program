import request from "@/utils/request"
Component({
  options: {},
  /**
   * 组件的属性列表
   */
  properties: {
    // 是否显示弹窗
    show: {
      type: Boolean,
      value: false
    },
    // 规则
    rules: {
      type: Array,
      value: [],
    },
    // 弹窗标题
    title: {
      type: String,
      value: '筛选'
    },
    // 是否显示默认图标
    showDefaultIcon: {
      type: Boolean,
      value: true
    },
  },
  observers: {
    rules() {
      this.initRules()
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    ruleList: [],
    dictObj: {}, // 数据字典
    // 示例
    rulesDemo: [{
      type: 'input',
      label: '订单编号',
      field: 'orderCode',
      placeholder: '请输入',
      iconName: 'shop', // vant组件库icon名称
    }, {
      type: 'select',
      label: '下拉单选',
      field: 'orderType',
      dictCode: 'bpm_release_status',
      dictOptions: null, // 自定义枚举，传入这个则不会取数据字典的值
    }, {
      type: 'date',
      label: '日期单选',
      field: 'orderDate'
    }, {
      type: 'dateRange',
      label: '日期范围选择',
      field: 'startDate',
      field2: 'endDate'
    }, {
      type: 'area',
      label: '地址选择',
      field: 'address'
    }],
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 初始化规则
    initRules() {
      let dictCodes = []
      let arr = []
      this.properties.rules.map(v => {
        if (v.dictCode) {
          dictCodes.push(v.dictCode)
        }
        v.value = v.value || ''
        if (v.type === 'dateRange') {
          v.value2 = v.value2 || ''
        }
        arr.push(v)
      })
      this.setData({
        ruleList: arr
      })
      this.getDicts(dictCodes)
    },
    // 获取数据字典
    async getDicts(codes) {
      let res = await request.get(`/crm-mdm/v1/dictionary/dictdata/findByDictTypeCodeList?dictTypeCodeList=${codes.join(',')}`)
      let resData = res.success ? res.result || {} : {}
      this.setData({
        dictObj: resData
      })
    },
    // 阻止冒泡
    catch: function () {},
    // 隐藏弹窗
    hideFilter: function () {
      this.setData({
        show: false
      })
    },
    // 打开弹窗
    openFilter: function () {
      this.setData({
        show: true
      })
    },
    // 点击重置按钮
    reset: function () {
      let obj = {}
      let ruleList = this.data.ruleList;
      ruleList = ruleList.map(v => {
        v.value = ''
        v.value2 = ''
        v.valueText = ''
        obj[v.field] = ''
        if (v.hasOwnProperty('field2')) {
          obj[v.field2] = ''
        }
        return v
      })
      this.setData({
        ruleList
      })
      console.log('reset', obj)
      this.triggerEvent('reset', obj)
    },
    // 点击确定按钮
    confirm: function () {
      this.hideFilter()
      let obj = {}
      this.data.ruleList.map(v => {
        obj[v.field] = v.value
        if (v.hasOwnProperty('field2')) {
          obj[v.field2] = v.value2
        }
      })
      console.log('confirm', obj)
      this.triggerEvent('confirm', obj)
    },

    // 输入框,日期
    inputChange(e) {
      let index = e.currentTarget.dataset.index
      let key = e.currentTarget.dataset.key || 'value'
      let ruleList = this.data.ruleList
      ruleList[index][key] = e.detail.value
      this.setData({
        ruleList
      })
      this.triggerEvent('filedChange', { rule: ruleList[index], ruleList })
    },

    // 下拉单选
    pickerChange(e) {
      let index = e.currentTarget.dataset.index
      let ruleList = this.data.ruleList

      let options = ruleList[index].dictOptions || this.data.dictObj[ruleList[index].dictCode]
      ruleList[index].value = options[e.detail.value].dictCode
      ruleList[index].valueText = options[e.detail.value].dictValue
      this.setData({
        ruleList
      })
      let rule = ruleList[index]
      if (rule.dictCode) {
        rule = {
          ...rule,
          dictCodeOptions: rule.dictOptions || this.data.dictObj[rule.dictCode]
        }
      }
      this.triggerEvent('filedChange', { rule, ruleList })
    },

    // 地区
    areaChange(e) {
      console.log('e', e)
      let index = e.currentTarget.dataset.index
      let ruleList = this.data.ruleList
      let val = e.detail.value || []
      val.forEach(v => {
        if (v.regionCode == '-1') {
          v.regionCode = ''
        }
        if (v.regionName === '全部') {
          v.regionName = ''
        }
      })

      let obj = {
        provinceCode: val[0] ? val[0].regionCode : "",
        provinceName: val[0] ? val[0].regionName : "",
        cityCode: val[1] ? val[1].regionCode : "",
        cityName: val[1] ? val[1].regionName : "",
        districtCode: val[2] ? val[2].regionCode : "",
        districtName: val[2] ? val[2].regionName : "",
        townCode: val[3] ? val[3].regionCode : "",
        townName: val[3] ? val[3].regionName : "",
      }
      if (!obj.provinceCode && !obj.cityCode && !obj.districtCode && !obj.townCode) {
        obj = ''
      }
      ruleList[index].value = obj
      ruleList[index].valueText = obj ? obj.provinceName + obj.cityName + obj.districtName + obj.townName : ''
      console.log('obj', ruleList[index])
      this.setData({
        ruleList
      })
      this.triggerEvent('filedChange', { rule: ruleList[index], ruleList })
    },

    // 请空选择项
    clearField(e) {
      let index = e.currentTarget.dataset.index
      let key = e.currentTarget.dataset.key || 'value'
      let ruleList = this.data.ruleList
      ruleList[index][key] = ''
      ruleList[index].valueText = ''
      this.setData({
        ruleList
      })
      this.triggerEvent('filedChange', { rule: ruleList[index], ruleList })
    }
  }
})