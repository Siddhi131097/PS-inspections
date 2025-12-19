import {StyleSheet} from 'react-native';

const mainStyle = theme => {
  return StyleSheet.create({
    inputStyle: {
        marginBottom: 15,
        margin: 20,
        height: 35,
        backgroundColor: theme.dark ? theme.colors.surface : theme.colors.whiteColor,
        padding: 0,
        ...theme.fonts.ttCommonsProMediumSmall,
      },
      divider: {
        height: 1,
        color: theme.colors.gray1,
      },
      extraStyleDivider: {
        height: 1,
        color: theme.colors.gray3,
        marginVertical: 4,
      },
      filterWrap: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        flex: 1,
        alignItems: 'center',
        paddingLeft: 10,
      },
      flex1: {
        flex: 1,
      },
      imageStyle: {
        width: 180,
        height: 32,
        resizeMode: 'contain',
      },
      mainWrap: {
        gap: 10,
        borderRadius: 30,
        overflow: 'hidden'
      },
  });
};

export default mainStyle;
