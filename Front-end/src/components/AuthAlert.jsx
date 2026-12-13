function AuthAlert({ message, details = [] }) {
  if (!message) {
    return null;
  }

  return (
    <div className="auth-alert" role="alert">
      <div>{message}</div>
      {details.length > 1 && (
        <ul className="auth-alert-list">
          {details.map((detail, index) => (
            <li key={`${detail}-${index}`}>{detail}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AuthAlert;
