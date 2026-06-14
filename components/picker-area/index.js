import request from "@/utils/request"
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    disabled: {
      type: Boolean,
      value: false
    },
    level: {
      type: Number,
      value: 3
    }, // 3-省市区三级，4-省市区街道四级
  },
  lifetimes: {
    attached: function () {
      // 在组件实例进入页面节点树时执行
      this.init()
    },
  },

  /**
   * 组件的初始数据
   */
  data: {
    range: [
      [],
      [],
      []
    ],
    indexValues: [0, 0, 0],
    rangeValueKey: "regionCode",
    rangeNameKey: "regionName",
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 初始化加载
    async init() {
      let range = [
        [],
        [],
        []
      ]
      let indexValues = [0, 0, 0]
      if (this.properties.level === 4) {
        range.push([])
        indexValues.push(0)
      }
      this.setData({
        range,
        indexValues
      }, async () => {
        // 获取省
        await this.getRegion('', 0)
        // 获取默认市
        if (this.data.range[0] && this.data.range[0].length) {
          const provinceCode = this.data.range[0][0][this.data.rangeValueKey]
          await this.getRegion(provinceCode, 1)
        }
        // 获取默认区
        if (this.data.range[1] && this.data.range[1].length) {
          const cityCode = this.data.range[1][0][this.data.rangeValueKey]
          await this.getRegion(cityCode, 2)
        }
        // 获取默认街道
        if (this.properties.level === 4 && this.data.range[2] && this.data.range[2].length) {
          const streetCode = this.data.range[2][0][this.data.rangeValueKey]
          await this.getRegion(streetCode, 3)
        }
      })
    },
    // 取消
    bindcancel(e) {
      this.triggerEvent("cancel")
    },
    // 确定
    bindchange(e) {
      const value = e.detail.value
      const province = this.data.range[0] ? this.data.range[0][value[0]] : null
      const city = this.data.range[1] ? this.data.range[1][value[1]] : null
      const district = this.data.range[2] ? this.data.range[2][value[2]] : null
      const street = this.data.range[3] ? this.data.range[3][value[3]] : null
      const arr = [province, city, district, street]
      console.log('确定', arr)
      const obj = {
        value: arr
      }
      this.triggerEvent("change", obj)
    },
    // 列改变
    async bindcolumnchange(e) {
      console.log('列', e)
      const {
        column,
        value
      } = e.detail
      let indexValues = this.data.indexValues
      indexValues[column] = value
      if (column === 0) {
        // 获取城市
        const provinceCode = this.data.range[column][value][this.data.rangeValueKey]
        console.log('当前城市', provinceCode)
        await this.getRegion(provinceCode, 1)
        // 获取默认区
        if (this.data.range[1] && this.data.range[1].length) {
          const cityCode = this.data.range[1][0][this.data.rangeValueKey]
          await this.getRegion(cityCode, 2)
        }
        // 获取默认街道
        if (this.properties.level === 4 && this.data.range[2] && this.data.range[2].length) {
          const streetCode = this.data.range[2][0][this.data.rangeValueKey]
          await this.getRegion(streetCode, 3)
        }
      } else if (column === 1) {
        // 获取区
        const cityCode = this.data.range[column][value][this.data.rangeValueKey]
        await this.getRegion(cityCode, 2)
        // 获取默认街道
        if (this.properties.level === 4 && this.data.range[2] && this.data.range[2].length) {
          const streetCode = this.data.range[2][0][this.data.rangeValueKey]
          await this.getRegion(streetCode, 3)
        }
      } else if (column === 2) {
        if (this.properties.level === 4) {
          // 获取街道
          const streetCode = this.data.range[column][value][this.data.rangeValueKey]
          await this.getRegion(streetCode, 3)
        }
      }
      // 刷新省市区选中下标
      indexValues = indexValues.map((v, i) => {
        if (i > column) {
          return 0
        } else {
          return v
        }
      })
      this.setData({
        indexValues
      })
    },
    /**
     *  获取省/市/区
     * @param {String} parentCode 行政区域编码
     * @param {Number} regionLevel 0-省，1-市，2-区，3-街道
     */
    async getRegion(parentCode, regionLevel) {
      // 清除之前的省市区数据
      let rangeList = this.data.range
      rangeList = rangeList.map((v, k) => {
        if (k > regionLevel) {
          return []
        } else {
          return v
        }
      })
      this.setData({
        range: rangeList
      })

      let res = await request.get(`/crm-mdm/v1/region/region/findRegionSelect`, {
        parentCode
      }, true, null, false)
      // console.log('res', res)
      if (res.success) {
        let range = this.data.range
        range[regionLevel] = res.result || []
        this.setData({
          range
        })
      }
    },
  }
})