import config from "./config";
import Toast from "@vant/weapp/toast/toast";
import request from "./request";

export function showToast(message = "", duration = 3000, mask = true) {
  let hasToast = Toast({
    message,
    duration,
    forbidClick: mask,
  });
  if (!hasToast) {
    // 没有自定义弹窗则使用微信弹窗
    wx.showToast({
      title: message,
      icon: "none",
      mask: mask,
      duration: duration,
    });
  }
}

export function showLoading(messge = "", duration = 2000) {
  wx.showLoading({
    title: messge,
    icon: "none",
    mask: true,
    duration: duration,
  });
}

export function hideLoading(messge, duration = 2000) {
  wx.hideLoading({
    title: messge,
    icon: "none",
    mask: true,
    duration: duration,
  });
}

/**
 * 格式化时间
 */
export const dateFormat = (fmt, date) => {
  let ret;
  date = new Date(date);
  const opt = {
    "Y+": date.getFullYear().toString(),
    "m+": (date.getMonth() + 1).toString(),
    "d+": date.getDate().toString(),
    "H+": date.getHours().toString(),
    "M+": date.getMinutes().toString(),
    "S+": date.getSeconds().toString(),
  };
  for (let k in opt) {
    ret = new RegExp("(" + k + ")").exec(fmt);
    if (ret) {
      fmt = fmt.replace(
        ret[1],
        ret[1].length == 1 ? opt[k] : opt[k].padStart(ret[1].length, "0")
      );
    }
  }
  return fmt;
};

// 精确加法
export const accAdd = (arg1, arg2) => {
  const value1 = isNaN(arg1) ? 0 : Number(arg1);
  const value2 = isNaN(arg2) ? 0 : Number(arg2);
  const decimal1 = value1.toString().split(".")[1];
  const decimal2 = value2.toString().split(".")[1];
  const point = Math.max(
    decimal1 ? decimal1.length : 0,
    decimal2 ? decimal2.length : 0
  );
  const multiple = Math.pow(10, point);

  return (
    Math.round(value1 * multiple) + Math.round(value2 * multiple)
  ) / multiple;
};

// 精确减法
export const accSub = (arg1, arg2) => {
  const value1 = isNaN(arg1) ? 0 : Number(arg1);
  const value2 = isNaN(arg2) ? 0 : Number(arg2);
  return accAdd(value1, -value2);
};

// 精确乘法
export const accMul = (arg1, arg2, digit) => {
  const value1 = isNaN(arg1) ? 0 : Number(arg1);
  const value2 = isNaN(arg2) ? 0 : Number(arg2);
  const decimal1 = value1.toString().split(".")[1];
  const decimal2 = value2.toString().split(".")[1];
  const point =
    (decimal1 ? decimal1.length : 0) + (decimal2 ? decimal2.length : 0);
  const result =
    (Number(value1.toString().replace(".", "")) *
      Number(value2.toString().replace(".", ""))) /
    Math.pow(10, point);

  return typeof digit !== "number"
    ? Number(result)
    : Number(result.toFixed(parseInt(digit)));
};

// 精确除法
export const accDiv = (arg1, arg2, digit) => {
  const value1 = isNaN(arg1) ? 0 : Number(arg1);
  const value2 = isNaN(arg2) ? 0 : Number(arg2);
  if (value2 === 0) {
    return 0;
  }
  const decimal1 = value1.toString().split(".")[1];
  const decimal2 = value2.toString().split(".")[1];
  const point =
    (decimal2 ? decimal2.length : 0) - (decimal1 ? decimal1.length : 0);
  const result =
    (Number(value1.toString().replace(".", "")) /
      Number(value2.toString().replace(".", ""))) *
    Math.pow(10, point);

  return typeof digit !== "number"
    ? Number(result)
    : Number(result.toFixed(parseInt(digit)));
};

// 检测手机号
export function checkPhone(phone) {
  let myreg = /^[1][3,4,5,6,7,8,9][0-9]{9}$/;
  if (!myreg.test(phone)) {
    return false;
  }
  return true;
}

/**
 * 计算两个日期之间的天数
 * @param {string} dateString1 开始日期 yyyy-MM-dd
 * @param {string} dateString2 结束日期 yyyy-MM-dd
 * @returns {number} 如果日期相同返回 1 天，开始日期大于结束日期返回 0
 */
export const getDaysBetween = (dateString1, dateString2) => {
  var startDate = Date.parse(dateString1);
  var endDate = Date.parse(dateString2);
  if (startDate > endDate) {
    return 0;
  }
  if (startDate == endDate) {
    return 1;
  }
  var days = (endDate - startDate) / (1 * 24 * 60 * 60 * 1000) + 1;
  return days;
};

/**
 * 获取两个日期之间的日期列表
 * @param {string} stime 开始日期 yyyy-MM-dd
 * @param {string} etime 结束日期 yyyy-MM-dd
 * @returns {Array}
 */
export const getdiffdate = (stime, etime) => {
  // 初始化日期列表数组
  var diffdate = new Array();
  var i = 0;

  // 开始日期小于等于结束日期时循环
  while (stime <= etime) {
    diffdate[i] = stime;

    // 获取开始日期时间戳
    var stime_ts = new Date(stime).getTime();

    // 增加一天时间戳后的日期
    var next_date = stime_ts + 24 * 60 * 60 * 1000;

    // 拼接年月日，这里的月份返回范围是 0-11，所以要加 1
    var next_dates_y = new Date(next_date).getFullYear() + "-";
    var next_dates_m =
      new Date(next_date).getMonth() + 1 < 10
        ? "0" + (new Date(next_date).getMonth() + 1) + "-"
        : new Date(next_date).getMonth() + 1 + "-";
    var next_dates_d =
      new Date(next_date).getDate() < 10
        ? "0" + new Date(next_date).getDate()
        : new Date(next_date).getDate();

    stime = next_dates_y + next_dates_m + next_dates_d;

    // 增加数组下标
    i++;
  }
  return diffdate;
};

// 格式化富文本
export function formatRichText(richText) {
  if (richText) {
    let newRichText = richText.replace(/<img[^>]*>/gi, function (match) {
      match = match
        .replace(/style="[^"]+"/gi, "")
        .replace(/style='[^']+'/gi, "");
      match = match
        .replace(/width="[^"]+"/gi, "")
        .replace(/width='[^']+'/gi, "");
      match = match
        .replace(/height="[^"]+"/gi, "")
        .replace(/height='[^']+'/gi, "");
      return match;
    });
    newRichText = newRichText.replace(/style="[^"]+"/gi, function (match) {
      match = match
        .replace(/width:[^;]+;/gi, "width:100%;")
        .replace(/width:[^;]+;/gi, "width:100%;");
      return match;
    });
    newRichText = newRichText.replace(/<br[^>]*\/>/gi, "");
    newRichText = newRichText.replace(
      /\<img/gi,
      '<img style="width:100%;height:auto;display:block;margin:10px 0;"'
    );
    newRichText = newRichText.replace(/src="/gi, `src="${config.baseURL}`);
    newRichText = newRichText.replace(/&nbsp;/g, "\xa0");
    newRichText = newRichText.replace(
      /<table>/g,
      '<table style="border: 1px solid #999;border-collapse: collapse;">'
    );
    newRichText = newRichText.replace(
      /<td>/g,
      '<td style="border: 1px solid #999;">'
    );
    return newRichText;
  }
  return "";
}

// 上传图片
export function chooseAndUploadImage(callback, options = {}) {
  wx.chooseMedia({
    count: 9,
    mediaType: ["image"], // 默认只能选择图片
    sizeType: ["compressed"], // 可以指定是原图还是压缩图，默认二者都有
    sourceType: ["album", "camera"], // 可以指定来源是相册还是相机，默认二者都有
    ...options,
    success: function (files) {
      console.log("files", files);
      let promiseList = [];
      wx.showLoading({
        title: "上传中...",
      });
      files.tempFiles.forEach((element) => {
        let promiseItem = new Promise((resolve, reject) => {
          wx.uploadFile({
            url: config.baseUploadUrl,
            filePath: element.tempFilePath,
            name: "file",
            header: {
              "content-type": "multipart/form-data",
              jwt: wx.getStorageSync("jwt"),
            },
            success: function (res) {
              // 上传本地图片到服务器，返回文件信息供表单提交时使用
              let response = JSON.parse(res.data);
              if (response.success) {
                // 上传成功后，取返回的文件信息
                console.log("上传成功 res", response);
                if (response.data && response.data.length) {
                  resolve(response.data[0]);
                } else {
                  showToast(response.errMsg || "接口未返回文件信息");
                  reject();
                }
              } else {
                showToast("上传接口调用失败");
                reject();
              }
            },
            fail: function () {
              showToast("上传错误");
            },
          });
        });
        promiseList.push(promiseItem);
      });
      Promise.all(promiseList).then((res) => {
        wx.hideLoading();
        const arr = (res || []).map((v) => {
          return {
            ...v,
            fileCode: v.id,
          };
        });
        callback(arr);
      });
    },
    fail: (e) => {
      console.log("chooseImage 失败", e);
    },
  });
}

// 转换 url 参数
export function parseUrlParams(url) {
  if (!url) return "";
  const params = url.indexOf("?") !== -1 ? url.split("?")[1] : url.split("?")[0];
  if (!params) {
    return {};
  }

  const paramPairs = params.split("&");
  const result = {};

  paramPairs.forEach((pair) => {
    const [key, value] = pair.split("=");
    result[key] = value;
  });

  return result;
}

/**
 * @desc 递归根据 functionCode 获取对应节点对象
 * @param {Array|Object} treeData 菜单树或单个节点
 * @param {String} functionCode 菜单编码
 * @param {String} childrenKey 子节点字段名，默认 children
 */
export const getNode = function (treeData, functionCode, childrenKey = 'children') {
  if (!treeData) {
    return;
  }

  if (Array.isArray(treeData)) {
    for (let i in treeData) {
      if (treeData[i].code == functionCode) {
        return treeData[i];
      }
      const children = treeData[i][childrenKey];
      if (children && children.length > 0) {
        let node = getNode(children, functionCode, childrenKey);
        if (node !== undefined) {
          return node;
        }
      }
    }
    return;
  }

  if (treeData.code == functionCode) {
    return treeData;
  }

  const children = treeData[childrenKey];
  if (children && children.length > 0) {
    return getNode(children, functionCode, childrenKey);
  }
};

/* 函数防抖 */
export const debounce = function (fn, interval) {
  var timer;
  var gapTime = interval || 1000; // 间隔时间，未传时默认 1000ms
  return function () {
    clearTimeout(timer);
    var context = this;
    var args = arguments; // 保存当前参数，供定时器触发时继续使用
    timer = setTimeout(function () {
      fn.call(context, ...args);
    }, gapTime);
  };
};

// 节流函数封装，触发后在 gapTime 时间内重复点击不再触发
export const throttle = (func, gapTime) => {
  gapTime = gapTime || 0;
  let _lastTime = null; // 记录上一次触发时间
  return function () {
    let _nowTime = +new Date();
    if (_nowTime - _lastTime > gapTime || !_lastTime) {
      func.apply(this, arguments); // 保留 this 和参数传给原函数
      _lastTime = _nowTime;
    }
  };
};

/**
 * @desc 递归深拷贝
 * @param {*} source 需要拷贝的对象
 * @returns
 */
export const cloneDeep = function (source) {
  let target;
  if (typeof source === "object") {
    target = source === null ? null : Array.isArray(source) ? [] : {};
    for (let key in source) {
      if (source.hasOwnProperty(key)) {
        if (typeof source[key] !== "object") {
          target[key] = source[key];
        } else {
          target[key] = cloneDeep(source[key]);
        }
      }
    }
  } else {
    target = source;
  }
  return target;
};

// 通过 ID 获取图片地址
export const getVenusImage = (id = "", options) => {
  if (!id) return "";
  let specail = "";
  let _specail = "";

  // 固定缩略尺寸
  if (options && options.width && options.height) {
    _specail = `special=zoomimage|width=${options.width}|height=${options.height}`;
  }

  // 默认水印，启用时必须定义 width 和 height
  if (options && options.waterMark) {
    let keys1 = Object.keys(options.waterMark);
    if (keys1 && keys1.length) {
      let new_specail = "markimage";
      keys1.forEach((key) => {
        new_specail += options.waterMark[key]
          ? `|${key}=${options.waterMark[key]}`
          : "";
      });
      const isShowString = new_specail.indexOf("|");
      _specail = `special=${
        isShowString > -1 ? new_specail : ""
      }${
        !options.originalDrawing && options.width && options.height
          ? `${isShowString > -1 ? "->" : ""}zoomimage|width=${options.width}|height=${options.height}`
          : ""
      }`;
    }
  }

  if (_specail) {
    specail = "?" + encodeURIComponent(_specail);
  }

  if (specail) {
    return id.startsWith("http") ? id : `${config.imgUrl}${id}.id${specail}`;
  }

  return id.startsWith("http") ? id : `${config.imgUrl}${id}.id`;
};

// 获取数据字典
export const getDicts = (dictNameList = []) => {
  let dicts = {};
  // 直接请求字典接口并转换为组件常用字段
  return new Promise((resolve, reject) => {
    if (Array.isArray(dictNameList)) {
      request
        .get("/crm-mdm/v1/dictionary/dictdata/findByDictTypeCodeList", {
          dictTypeCodeList: dictNameList.join(","),
        })
        .then((res) => {
          if (res.success) {
            const { result } = res;
            Object.entries(result || {}).forEach((item) => {
              const [dictName, dict = []] = item;
              let dictMap = [];
              dictMap = dict.map((it) => {
                return {
                  ...it,
                  text: it.dictValue,
                  value: it.dictCode,
                };
              });
              dicts[dictName] = dictMap;
            });
            resolve(dicts);
          }
        });
    } else {
      console.warn("请传入数据字典编码集合");
      reject();
    }
  });
};

/**
 * 根据指定属性对数组去重
 * @param {Array} arr 需要去重的数组
 * @param {string} key 用于去重的属性名
 * @returns {Array} 去重后的新数组
 */
export const uniqueBy = (arr, key) => {
  if (!arr) return [];
  const map = new Map();
  arr.forEach((item) => map.set(item[key], item));
  return Array.from(map.values());
};
