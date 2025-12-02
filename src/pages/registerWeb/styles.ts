import styled from "styled-components";

export const FullScreen = styled.div<{ backgroundColor: string; type?: string }>`
  width: 100%;
  min-height: 100vh;
  background-color: "#000000";
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  padding: 0;
  margin: 0;
`;

export const Container = styled.div`
  width: 100%;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  box-sizing: border-box;
`;
