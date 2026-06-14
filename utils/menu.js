import request from "./request.js"

const defaultIcon = "/images/menu_icon.png"
const menuImages = [{
  title: "员工管理",
  icon: "/images/menu_icon.png",
  code: "CRM2026042300001002001"
}]

// 设置图片入菜单
export function setImage(menuList = [], imageList = menuImages, isChildren = false) {
  menuList.forEach(v => {
    if (isChildren) {
      // 设置菜单下的子级菜单的图片
      if (v.children && v.children.length > 0) {
        v.children.forEach(m => {
          imageList.forEach(o => {
            // 优先通过编码匹配,兼容title匹配
            if (m.code && o.code && m.code == o.code) {
              m.img = o.icon
            } else if (m.comment == o.title) {
              m.img = o.icon
            } else {
              m.img = defaultIcon
            }
          })
        })
      }
    } else {
      // 设置该菜单的图片
      imageList.forEach(o => {
        if (v.code && o.code && v.code == o.code) {
          v.img = o.icon
        } else if (v.comment == o.title) {
          v.img = o.icon
        } else {
          v.img = defaultIcon
        }
      })
    }
  })
  return menuList
}

// 获取菜单数据
export function getMenu() {
  const params = {
    viewItem: true,
    status: 1
  }

  return request.get(`/crm-mdm/v1/competences/competences/cache/findByViewItemAndCurrentUser`, params).then(res => {
    if (!res.success) {
      return Promise.reject(res)
    }

    let result = Array.isArray(res.data) ? res.data : []
    let SFAMenu = result.find(v => v.code == 'CRM2026042300001') //获取小程序父节点

    if (!SFAMenu) {
      wx.setStorageSync('menuList', [])
      return []
    };

    let list = SFAMenu.children || []
    list.forEach(v => {
      if (v.comment == '工作台') {
        v.children = setImage(v.children, menuImages, true)
      } else if (v.comment == '我的') {
        v.children = setImage(v.children, menuImages, false)
      }
    });

    wx.setStorageSync('menuList', list)
    return list
  })
}