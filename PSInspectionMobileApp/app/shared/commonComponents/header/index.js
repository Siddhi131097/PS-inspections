import React from 'react';
import {Appbar, useTheme} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';
import {Image, View} from 'react-native';
import createStyles from './styles';

const Header = ({title, back, onBackPress, rightIcon, onRightPress, rightComponent, leftImage, SvgImage, svgStyle}) => {
  const navigation = useNavigation();
  const styles = createStyles();
  let {centerAlign, imageStyle} = styles;
  const theme = useTheme();

  return (
    <Appbar.Header style={{backgroundColor: theme.dark ? theme.colors.blackColor : theme.colors.whiteColor}}>
      {(back && <Appbar.Action icon="arrow-left" onPress={onBackPress || (() => navigation.goBack())} />) ||
        (leftImage && <Image source={leftImage} style={imageStyle} />) ||
        (SvgImage && <Image source={SvgImage} style={svgStyle} />) ||
        null}
      <Appbar.Content title={title} style={centerAlign} />
      {rightIcon && <Appbar.Action icon={rightIcon} onPress={onRightPress} />}

      {rightComponent && <View>{rightComponent}</View>}
    </Appbar.Header>
  );
};

export default Header;
