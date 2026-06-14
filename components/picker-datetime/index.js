/**
 * 日期时间选择组件
 */
import {
  dateFormat
} from '@/utils/util'
Component({
  options: {
    // 在组件定义时的选项中启用多slot支持
    multipleSlots: true,
    // 在组件定义时的选项中启用全局样式
    addGlobalClass: true
  },
  /**
   * 组件的属性列表
   */
  properties: {
    // datetime：选择完整时间；date：选择日期（年月日）；year-month：选择日期（年月）；time：选择时间
    type: {
      type: String,
      value: 'datetime'
    },
    // 传入的日期
    value: {
      type: String,
      value: ''
    },
    minDate: {
      type:Number,
      optionalTypes: [Number, String],
      value: new Date(new Date().getFullYear()-10, 1, 1).getTime()
    },
    maxDate: {
      type:Number,
      optionalTypes: [Number, String],
      value: new Date(new Date().getFullYear()+10, 12, 31).getTime()
    },
    minHour: {
      type: Number,
      value: 0
    },
    maxHour: {
      type: Number,
      value: 23
    },
    minMinute: {
      type: Number,
      value: 0
    },
    maxMinute: {
      type: Number,
      value: 59
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    show: false, // 是否弹出弹窗
    // 当type为time时，defaultValue为String类型；其他时候defaultValue为Number类型
    currentDate: new Date().getTime(),
    formatter: function(type, value){
      if(type === 'year'){
        return `${value}年`
      }else if(type === 'month'){
        return `${value}月`
      }else if(type === 'day'){
        return `${value}日`
      }
      return value
    },
  },

  /**
   *  组件数据字段监听器，用于监听 properties 和 data 的变化
   */ 
  observers: {
    value: function (e) {
      this.initValue()
    },
    minDate: function(e){
      if(typeof(e)=='string'){
        this.setData({
          minDate: new Date(e).getTime()
        })
      }
    },
    maxDate: function(e){
      if(typeof(e)=='string'){
        this.setData({
          maxDate: new Date(e).getTime()
        })
      }
    }
  },

  /**
   *  组件生命周期声明对象
   */ 
  lifetimes: {
    // 生命周期函数，可以为函数，或一个在methods段中定义的方法名
    attached: function () {
      // 默认类型
      if(!this.data.type){
        this.setData({
          type: 'datetime'
        })
      }
      // // 默认时间
      // let value = this.data.value
      // let currentDate = new Date().getTime()
      // if(!value){
      //   if(this.data.type == 'time'){
      //     this.setData({
      //       currentDate: '00:00'
      //     })
      //   }else{
      //     this.setData({
      //       currentDate: currentDate
      //     })
      //   }
      // }else{
      //   if(this.data.type == 'time'){
      //     this.setData({
      //       currentDate: value
      //     })
      //   }else{
      //     this.setData({
      //       currentDate: new Date(value).getTime()
      //     })
      //   }
      // }
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    initValue: function(){
      // 默认时间
      let value = this.data.value
      let currentDate = new Date().getTime()
      if(!value){
        if(this.data.type == 'time'){
          this.setData({
            currentDate: '00:00'
          })
        } else{
          this.setData({
            currentDate: currentDate
          })
        }
      }else{
        if(this.data.type == 'time'){
          this.setData({
            currentDate: value
          })
        }else{
          this.setData({
            currentDate: new Date(value).getTime()
          })
        }
      }
    },
    // 显示弹窗
    showPopup: function(){
      this.setData({
        show: true
      })
    },
    // 关闭弹窗
    closePopup: function(){
      this.setData({
        show: false
      })
    },
    // 点击取消按钮
    cancel: function(){
      this.closePopup()
      this.triggerEvent('cancel')
    },
    // 点击确定按钮
    confirm: function(e){
      this.closePopup()
      let val = e.detail
      let value = this.data.value
      let type = this.data.type
      if(type === 'datetime'){
        value = dateFormat('YYYY-mm-dd HH:MM:SS', val)
      }else if(type === 'date'){
        value = dateFormat('YYYY-mm-dd', val)
      }else if(type === 'year-month'){
        value = dateFormat('YYYY-mm', val)
      }else{
        value = val
      }
      this.triggerEvent('confirm', { value: value })
    }
  }
})
