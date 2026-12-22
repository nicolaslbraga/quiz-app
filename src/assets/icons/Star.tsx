import Svg, { Path } from 'react-native-svg';

interface StarProps {
  size?: number;
  color?: string;
}

export default function Star({ size = 20, color = '#F2C94C' }: StarProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M10.5833 2.54166L12.3083 7.30832L17.375 7.47499C17.9083 7.49165 18.1333 8.16665 17.7083 8.49999L13.7083 11.6083L15.1167 16.475C15.2667 16.9917 14.6917 17.4083 14.25 17.1083L10.0583 14.2667L5.86667 17.1083C5.42501 17.4083 4.85001 16.9917 5.00001 16.475L6.40834 11.6083L2.39167 8.49999C1.96667 8.17499 2.19167 7.49165 2.72501 7.47499L7.79167 7.30832L9.51667 2.54166C9.69167 2.04166 10.4 2.04166 10.5833 2.54166Z" fill={color} />
    </Svg>
  );
}



