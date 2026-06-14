import config from "./config.js";
import {
  showToast,
  showLoading,
  hideLoading
} from "./util";

class Request {
  constructor() {
    this.loadingCount = 0;
    this.isRedirectingToLogin = false;
  }

  startLoading(showLoad) {
    if (!showLoad) {
      return;
    }

    // 并发请求共用一个 loading，由计数器统一控制显示和关闭。
    if (this.loadingCount === 0) {
      showLoading("加载中...");
    }

    this.loadingCount += 1;
  }

  stopLoading(showLoad) {
    if (!showLoad) {
      return;
    }

    this.loadingCount = Math.max(0, this.loadingCount - 1);

    // 所有打开过 loading 的请求都结束后，再真正关闭弹层。
    if (this.loadingCount === 0) {
      hideLoading();
    }
  }

  isLoginExpired(res) {
    const data = res.data || {};

    return (
      String(res.statusCode) === "601" ||
      String(data.responseCode) === "601" ||
      String(data.code) === "601"
    );
  }

  redirectToLogin(showError) {
    // 登录失效后直接清空本地缓存，避免残留旧状态。
    wx.clearStorageSync();

    if (this.isRedirectingToLogin) {
      return;
    }

    // 多个请求同时失效时，只触发一次跳转，避免重复 reLaunch。
    this.isRedirectingToLogin = true;

    if (showError) {
      showToast("登录信息已过期，请重新登录");
    }

    setTimeout(() => {
      wx.reLaunch({
        url: "/pages/login/index",
      });
      this.isRedirectingToLogin = false;
    }, 2000);
  }

  handleResponse(res, showError) {
    if (typeof res.data === "string") {
      try {
        res.data = JSON.parse(res.data);
      } catch (error) {
        // 服务端返回的不是 JSON 字符串时，保留原始值继续走后续逻辑。
      }
    }

    if (res.statusCode === 200) {
      if (res.data && res.data.success) {
        return {
          ok: true,
          data: res.data,
        };
      }

      if (this.isLoginExpired(res)) {
        this.redirectToLogin(showError);
        return {
          ok: false,
          error: res,
        };
      }

      const message =
        (res.data && (res.data.message || res.data.errorMsg)) ||
        "网络请求失败，请稍后重试";

      if (showError) {
        showToast(message);
      }

      return {
        ok: false,
        error: res,
      };
    }

    if (this.isLoginExpired(res)) {
      this.redirectToLogin(showError);
      return {
        ok: false,
        error: res,
      };
    }

    if (showError) {
      showToast("系统开小差了，请稍后再试！");
    }

    return {
      ok: false,
      error: res,
    };
  }

  request(method, path, data, header, showError = true, showLoad = true) {
    const requestData = data;
    const requestPath = path;
    const requestHeader = {
      "Content-Type": "application/json;charset=utf-8",
      jwt: wx.getStorageSync("jwt") || "",
      ...header,
    };
    this.startLoading(showLoad);
    return new Promise((resolve, reject) => {
      wx.request({
        url: config.baseURL + requestPath,
        method,
        header: requestHeader,
        data: requestData,
        timeout: 60000,
        success: (res) => {
          const result = this.handleResponse(res, showError);

          console.log(`接口${requestPath}请求参数:`, requestData);
          console.log(`接口${requestPath}请求结果:`, res.data);

          if (result.ok) {
            resolve(result.data);
            return;
          }

          reject(result.error || res);
        },
        fail: (error) => {
          if (showError) {
            showToast(
              error.errMsg === "request:fail timeout" ?
              "请求超时" :
              "网络请求失败，请稍后重试"
            );
          }

          reject(error);
        },
        complete: () => {
          this.stopLoading(showLoad);
        },
      });
    });
  }

  post(path, data, header, showError = true, showLoad = true) {
    return this.request("POST", path, data, header, showError, showLoad);
  }

  patch(path, data, header, showError = true, showLoad = true) {
    return this.request("PATCH", path, data, header, showError, showLoad);
  }

  get(path, data, header, showError = true, showLoad = true) {
    return this.request("GET", path, data, header, showError, showLoad);
  }

  form(path, data, header, showError = true, showLoad = true) {
    return this.request(
      "POST",
      path,
      data, {
        "Content-Type": "application/x-www-form-urlencoded",
        ...header,
      },
      showError,
      showLoad
    );
  }
}

export default new Request();