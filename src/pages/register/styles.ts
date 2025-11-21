import styled from "styled-components";

export const FullScreen = styled.div<{ backgroundColor: string; type?: string }>`
  width: 100%;
  min-height: 100vh;
  background-color: "#000000";
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`;

export const Container = styled.div`
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;
