const App = getApp()
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    tabs: Array,
    key: String,
    active: {
      type: Number,
      optionalTypes: [String, Number],
      value: 0
    },
    scroll:{
      type:Boolean,
      value:false
    }
  },
  externalClasses: ["custom-class", "tab-class", "tab-active-class", "tab-line-class"],
  /**
   * 组件的初始数据
   */
  data: {
    numWidth: 18, // 数字宽度
    // active: 0,
    offsetLeft: 0,
    elementWidth: 100,
  },
  observers: {
    tabs: function(val){
      if(val&&val.length>0){
        // this.createSelectorQuery().selectAll('.tab-item').boundingClientRect().exec((res) => {
        //   let left = res[0][0].left
        //   this.setData({
        //     offsetLeft: res[0][this.data.active].left - left,
        //     elementWidth: res[0][this.data.active].width,
        //   })
        // })
        this.createSelectorQuery().select('.tab-item-num').boundingClientRect().exec((res) => {
          if(res && res.length>0){
            this.setData({
              numWidth: res[0]?res[0].width:this.data.numWidth
            })
          }
        })
      }
    },
    // active:function(val){
    //   this.dynamicSetting(val);
    // }
  },
  /**
   * 组件的方法列表
   */
  methods: {
    /**
     * 切换tab
     */
    onChange(e) {
      let idx  = e.currentTarget.dataset.idx
      this.setData({
        active: idx,
      }, () => {
        // this.dynamicSetting(idx)
        this.triggerEvent('change', { index: idx })
      })
    },
    dynamicSetting(idx){
      this.createSelectorQuery().selectAll('.tab-item').boundingClientRect().exec((res) => {
        let left = res && Array.isArray(res) && res.length && res[0] && res[0][0] && res[0][0].left || 0
        this.setData({
          offsetLeft: (res && Array.isArray(res) && res.length && res[0] && res[0][idx] && res[0][idx].left || 0) - left
        })
      });
    },
  }
})
