import { AuthService } from "@/services";
import { useState } from "react";
import { message } from "antd";
import { LocalStorageUtil } from "@/utils";
export default function Login() {
  const [messageApi, contextHolder] = message.useMessage();
  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  });
  function loginHandle() {
    AuthService.login(loginData)
      .then((res) => {
        const { code, token, message } = res;
        if (code === 0) {
          LocalStorageUtil.set("token", token);
          messageApi.success(message);
        //   navigate('/blog/list')
        }
      })
      .catch((err) => {
        messageApi.error("检查账号密码是否正确", err);
      });
  }

  return (
    <div className="maoboli p-10 min-w-120 flex flex-col justify-center items-center gap-10">
      {contextHolder}
      <h2 className="text-4xl font-bold">LOGIN</h2>
      <div className="relative w-full">
        <input
          type="text"
          required
          className="
          w-full p-3 border-2 border-gray-400 text-white
          rounded-md outline-none font-bold duration-300 peer
          focus:border-teal-400
          "
          value={loginData.username}
          onChange={(e) =>
            setLoginData({ ...loginData, username: e.target.value })
          }
        />
        <span
          className="
        absolute left-0 p-3 font-bold pointer-events-none duration-300 uppercase
        peer-focus:translate-x-4
        peer-focus:-translate-y-2
        peer-focus:py-0
        peer-focus:tracking-[2]
        peer-focus:text-xs
        peer-focus:bg-teal-500
        peer-focus:text-white
        peer-valid:translate-x-4
        peer-valid:-translate-y-2
        peer-valid:py-0
        peer-valid:tracking-[2]
        peer-valid:text-xs
        peer-valid:bg-teal-500
        peer-valid:text-white
        "
        >
          username or emai
        </span>
      </div>
      <div className="relative w-full">
        <input
          type="password"
          required
          className="
          w-full p-3 border-2 border-gray-400 text-white
          rounded-md outline-none font-bold duration-300 peer
          focus:border-teal-400
          "
          value={loginData.password}
          onChange={(e) =>
            setLoginData({ ...loginData, password: e.target.value })
          }
        />
        <span
          className="
        absolute left-0 p-3 font-bold pointer-events-none duration-300 uppercase
        peer-focus:translate-x-4
        peer-focus:-translate-y-2
        peer-focus:py-0
        peer-focus:tracking-[2]
        peer-focus:text-xs
        peer-focus:bg-teal-500
        peer-focus:text-white
        peer-valid:translate-x-4
        peer-valid:-translate-y-2
        peer-valid:py-0
        peer-valid:tracking-[2]
        peer-valid:text-xs
        peer-valid:bg-teal-500
        peer-valid:text-white
        "
        >
          password
        </span>
      </div>
      <div className="maoboli py-1 px-8 ">
        <button
          onClick={loginHandle}
          className="max-w-20 py-2 font-bold duration-300 cursor-pointer flex justify-center hover:text-white"
        >
          LOGIN
        </button>
      </div>
    </div>
  );
}
