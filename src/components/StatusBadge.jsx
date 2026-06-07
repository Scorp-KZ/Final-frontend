import classNames from "classnames";

function StatusBadge({ status }) {
  return <span className={classNames("badge", `badge-${status}`)}>{status}</span>;
}

export default StatusBadge;
