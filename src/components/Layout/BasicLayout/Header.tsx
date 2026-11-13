import { Badge, Avatar } from 'antd';
// import { UserOutlined } from '@ant-design/icons';

export default function Header() {
  return (
    <div className="maoboli flex justify-between px-10 py-3 my-2">
      <div></div>
      <div>
        <Badge count={1}>
          <Avatar shape="square" src="https://api.dicebear.com/7.x/miniavs/svg?seed=1" />
        </Badge>
      </div>
    </div>
  );
}
